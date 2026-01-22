-- Create credentials table for faculty attestation
CREATE TABLE IF NOT EXISTS credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  faculty_name TEXT NOT NULL,
  email TEXT NOT NULL,
  institution TEXT NOT NULL,
  credential_type TEXT NOT NULL,
  issuing_body TEXT NOT NULL,
  issue_date DATE NOT NULL,
  expiration_date DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  document_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ
);

-- Create index for faster status filtering
CREATE INDEX IF NOT EXISTS idx_credentials_status ON credentials(status);
CREATE INDEX IF NOT EXISTS idx_credentials_email ON credentials(email);
CREATE INDEX IF NOT EXISTS idx_credentials_created_at ON credentials(created_at DESC);

-- Enable Row Level Security
ALTER TABLE credentials ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read approved credentials (for verification)
CREATE POLICY "Anyone can view approved credentials"
  ON credentials
  FOR SELECT
  USING (status = 'approved');

-- Policy: Authenticated users can insert their own credentials
CREATE POLICY "Authenticated users can submit credentials"
  ON credentials
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Policy: Users can view their own credentials (any status)
CREATE POLICY "Users can view own credentials"
  ON credentials
  FOR SELECT
  TO authenticated
  USING (email = auth.jwt()->>'email');

-- Policy: Admins can view all credentials
-- Note: You'll need to create an admin role or use a custom claim
CREATE POLICY "Admins can view all credentials"
  ON credentials
  FOR SELECT
  TO authenticated
  USING (
    auth.jwt()->>'role' = 'admin' OR
    auth.jwt()->'app_metadata'->>'role' = 'admin'
  );

-- Policy: Admins can update credential status
CREATE POLICY "Admins can update credentials"
  ON credentials
  FOR UPDATE
  TO authenticated
  USING (
    auth.jwt()->>'role' = 'admin' OR
    auth.jwt()->'app_metadata'->>'role' = 'admin'
  )
  WITH CHECK (
    auth.jwt()->>'role' = 'admin' OR
    auth.jwt()->'app_metadata'->>'role' = 'admin'
  );

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER update_credentials_updated_at
  BEFORE UPDATE ON credentials
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data for testing
INSERT INTO credentials (faculty_name, email, institution, credential_type, issuing_body, issue_date, status)
VALUES
  ('Dr. Jane Smith', 'jane.smith@stanford.edu', 'Stanford University', 'Ph.D. in Computer Science', 'Massachusetts Institute of Technology', '2020-05-15', 'approved'),
  ('Prof. John Doe', 'john.doe@berkeley.edu', 'UC Berkeley', 'Teaching Certification', 'State Board of Education', '2018-06-01', 'pending'),
  ('Dr. Emily Chen', 'emily.chen@harvard.edu', 'Harvard University', 'M.D.', 'Johns Hopkins University', '2019-08-20', 'pending'),
  ('Prof. Michael Brown', 'm.brown@mit.edu', 'MIT', 'Ph.D. in Physics', 'Caltech', '2015-12-10', 'approved'),
  ('Dr. Sarah Wilson', 'sarah.w@yale.edu', 'Yale University', 'J.D.', 'Columbia Law School', '2021-05-22', 'rejected')
ON CONFLICT DO NOTHING;
