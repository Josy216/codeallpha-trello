-- Update the requesting_user_id function to work with Clerk JWT tokens
CREATE OR REPLACE FUNCTION requesting_user_id()
RETURNS text AS $$
  SELECT NULLIF(
    current_setting('request.jwt.claims', true)::json->>'sub',
    ''
  )::text;
$$ LANGUAGE SQL STABLE;

-- Alternative function that tries multiple JWT claim locations
CREATE OR REPLACE FUNCTION requesting_user_id_clerk()
RETURNS text AS $$
DECLARE
  jwt_claims json;
  user_id text;
BEGIN
  -- Get JWT claims
  jwt_claims := current_setting('request.jwt.claims', true)::json;
  
  -- Try different possible locations for user ID in Clerk JWT
  user_id := COALESCE(
    jwt_claims->>'sub',           -- Standard JWT sub claim
    jwt_claims->>'user_id',       -- Clerk user_id
    jwt_claims->>'clerk_user_id'  -- Alternative Clerk format
  );
  
  RETURN NULLIF(user_id, '');
EXCEPTION
  WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql STABLE;
