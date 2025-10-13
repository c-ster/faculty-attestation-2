-- Fix search_path for functions to prevent security issues

-- Drop and recreate update_updated_at_column with proper search_path
DROP TRIGGER IF EXISTS update_papers_updated_at ON public.papers;
DROP FUNCTION IF EXISTS public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_papers_updated_at
  BEFORE UPDATE ON public.papers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Drop and recreate search_papers with proper search_path
DROP FUNCTION IF EXISTS public.search_papers(TEXT, language_code, BOOLEAN, DATE, DATE);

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
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;