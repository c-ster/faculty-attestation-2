-- Add vector embeddings support for semantic search
CREATE EXTENSION IF NOT EXISTS vector;

-- Add embedding column to papers table
ALTER TABLE public.papers 
ADD COLUMN IF NOT EXISTS embedding vector(1536);

-- Create index for vector similarity search
CREATE INDEX IF NOT EXISTS papers_embedding_idx ON public.papers 
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- Add source configuration table for multi-source scraping
CREATE TABLE IF NOT EXISTS public.scraping_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  base_url TEXT NOT NULL,
  enabled BOOLEAN DEFAULT true,
  last_scraped_at TIMESTAMP WITH TIME ZONE,
  papers_count INTEGER DEFAULT 0,
  config JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.scraping_sources ENABLE ROW LEVEL SECURITY;

-- Drop existing policy if it exists and recreate
DROP POLICY IF EXISTS "Public read access for scraping_sources" ON public.scraping_sources;
CREATE POLICY "Public read access for scraping_sources" 
ON public.scraping_sources FOR SELECT USING (true);

-- Insert default sources
INSERT INTO public.scraping_sources (name, base_url, enabled, config) VALUES
  ('arXiv', 'https://arxiv.org', true, '{"categories": ["quant-ph", "physics.atom-ph"]}'::jsonb),
  ('PubMed', 'https://pubmed.ncbi.nlm.nih.gov', false, '{"search_terms": ["atom interferometry", "quantum sensing"]}'::jsonb),
  ('IEEE Xplore', 'https://ieeexplore.ieee.org', false, '{"keywords": ["atom interferometry"]}'::jsonb)
ON CONFLICT (name) DO NOTHING;

-- Create function for semantic search
CREATE OR REPLACE FUNCTION public.search_papers_semantic(
  query_embedding vector(1536),
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 20
)
RETURNS TABLE (
  id uuid,
  title text,
  title_translated text,
  abstract text,
  abstract_translated text,
  language language_code,
  publication_date date,
  journal text,
  has_dataset boolean,
  similarity float
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    p.id,
    p.title,
    p.title_translated,
    p.abstract,
    p.abstract_translated,
    p.language,
    p.publication_date,
    p.journal,
    p.has_dataset,
    1 - (p.embedding <=> query_embedding) as similarity
  FROM public.papers p
  WHERE p.embedding IS NOT NULL
    AND 1 - (p.embedding <=> query_embedding) > match_threshold
  ORDER BY p.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;