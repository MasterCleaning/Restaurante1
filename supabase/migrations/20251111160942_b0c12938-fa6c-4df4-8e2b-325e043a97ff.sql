-- Create a SECURITY DEFINER function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles
    WHERE user_id = _user_id
  )
$$;

-- Create a function to bootstrap the first admin if table is empty
CREATE OR REPLACE FUNCTION public.create_first_admin(_user_id uuid, _full_name text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  admin_count integer;
BEGIN
  -- Check if any admins exist
  SELECT COUNT(*) INTO admin_count FROM public.admin_profiles;
  
  -- If no admins exist, create the first one
  IF admin_count = 0 THEN
    INSERT INTO public.admin_profiles (user_id, full_name, role)
    VALUES (_user_id, _full_name, 'admin');
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$;