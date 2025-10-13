-- Create enum for languages
CREATE TYPE public.language_code AS ENUM ('en', 'cn', 'jp', 'ru', 'fr', 'de', 'sp', 'kr');

-- Create enum for interferometer types
CREATE TYPE public.interferometer_type AS ENUM (
  'mach_zehnder',
  'ramsey_borde',
  'raman',
  'bragg',
  'atom_chip',
  'other'
);

-- Create enum for atomic species
CREATE TYPE public.atomic_species AS ENUM (
  'rubidium_87',
  'cesium_133',
  'strontium_87',
  'ytterbium_171',
  'potassium_39',
  'sodium_23',
  'other'
);

-- Papers table
CREATE TABLE public.papers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  title_translated TEXT,
  abstract TEXT,
  abstract_translated TEXT,
  doi TEXT UNIQUE,
  arxiv_id TEXT UNIQUE,
  language language_code NOT NULL DEFAULT 'en',
  publication_date DATE,
  journal TEXT,
  source_url TEXT,
  has_dataset BOOLEAN DEFAULT false,
  translation_confidence NUMERIC(3,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Authors table
CREATE TABLE public.authors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  institution TEXT,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Paper-Author junction table
CREATE TABLE public.paper_authors (
  paper_id UUID REFERENCES public.papers(id) ON DELETE CASCADE,
  author_id UUID REFERENCES public.authors(id) ON DELETE CASCADE,
  author_order INTEGER,
  PRIMARY KEY (paper_id, author_id)
);

-- Methodologies table
CREATE TABLE public.methodologies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paper_id UUID REFERENCES public.papers(id) ON DELETE CASCADE,
  interferometer_type interferometer_type,
  atomic_species atomic_species,
  interrogation_time_ms NUMERIC,
  sensitivity_rad_per_s TEXT,
  setup_details JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Keywords/Tags table
CREATE TABLE public.keywords (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Paper-Keyword junction table
CREATE TABLE public.paper_keywords (
  paper_id UUID REFERENCES public.papers(id) ON DELETE CASCADE,
  keyword_id UUID REFERENCES public.keywords(id) ON DELETE CASCADE,
  PRIMARY KEY (paper_id, keyword_id)
);

-- Citations table
CREATE TABLE public.citations (
  citing_paper_id UUID REFERENCES public.papers(id) ON DELETE CASCADE,
  cited_paper_id UUID REFERENCES public.papers(id) ON DELETE CASCADE,
  PRIMARY KEY (citing_paper_id, cited_paper_id)
);

-- Scraping jobs table
CREATE TABLE public.scraping_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  papers_found INTEGER DEFAULT 0,
  errors JSONB,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  completed_at TIMESTAMP WITH TIME ZONE
);

-- Enable Row Level Security
ALTER TABLE public.papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paper_authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.methodologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paper_keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.citations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scraping_jobs ENABLE ROW LEVEL SECURITY;

-- Public read access for all research data (this is a public research platform)
CREATE POLICY "Public read access for papers"
  ON public.papers FOR SELECT
  USING (true);

CREATE POLICY "Public read access for authors"
  ON public.authors FOR SELECT
  USING (true);

CREATE POLICY "Public read access for paper_authors"
  ON public.paper_authors FOR SELECT
  USING (true);

CREATE POLICY "Public read access for methodologies"
  ON public.methodologies FOR SELECT
  USING (true);

CREATE POLICY "Public read access for keywords"
  ON public.keywords FOR SELECT
  USING (true);

CREATE POLICY "Public read access for paper_keywords"
  ON public.paper_keywords FOR SELECT
  USING (true);

CREATE POLICY "Public read access for citations"
  ON public.citations FOR SELECT
  USING (true);

CREATE POLICY "Public read access for scraping_jobs"
  ON public.scraping_jobs FOR SELECT
  USING (true);

-- Create indexes for better query performance
CREATE INDEX idx_papers_language ON public.papers(language);
CREATE INDEX idx_papers_publication_date ON public.papers(publication_date DESC);
CREATE INDEX idx_papers_has_dataset ON public.papers(has_dataset);
CREATE INDEX idx_papers_doi ON public.papers(doi);
CREATE INDEX idx_papers_arxiv ON public.papers(arxiv_id);
CREATE INDEX idx_methodologies_paper ON public.methodologies(paper_id);
CREATE INDEX idx_methodologies_type ON public.methodologies(interferometer_type);
CREATE INDEX idx_methodologies_species ON public.methodologies(atomic_species);
CREATE INDEX idx_authors_name ON public.authors(name);

-- Trigger for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_papers_updated_at
  BEFORE UPDATE ON public.papers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to search papers with filters
CREATE OR REPLACE FUNCTION public.search_papers(
  search_query TEXT DEFAULT NULL,
  filter_language language_code DEFAULT NULL,
  filter_has_dataset BOOLEAN DEFAULT NULL,
  filter_date_from DATE DEFAULT NULL,
  filter_date_to DATE DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  title_translated TEXT,
  abstract TEXT,
  language language_code,
  publication_date DATE,
  journal TEXT,
  has_dataset BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.title,
    p.title_translated,
    p.abstract,
    p.language,
    p.publication_date,
    p.journal,
    p.has_dataset
  FROM public.papers p
  WHERE
    (search_query IS NULL OR 
     p.title ILIKE '%' || search_query || '%' OR
     p.title_translated ILIKE '%' || search_query || '%' OR
     p.abstract ILIKE '%' || search_query || '%')
    AND (filter_language IS NULL OR p.language = filter_language)
    AND (filter_has_dataset IS NULL OR p.has_dataset = filter_has_dataset)
    AND (filter_date_from IS NULL OR p.publication_date >= filter_date_from)
    AND (filter_date_to IS NULL OR p.publication_date <= filter_date_to)
  ORDER BY p.publication_date DESC NULLS LAST
  LIMIT 100;
END;
$$ LANGUAGE plpgsql;