-- Allow everyone to read papers (public research database)
CREATE POLICY "Anyone can view papers"
ON public.papers
FOR SELECT
TO public
USING (true);