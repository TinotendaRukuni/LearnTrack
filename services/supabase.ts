
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://yyopgigqspyvrzirtkjr.supabase.co';
const SUPABASE_KEY = 'sb_publishable_EbinKWby3_hAPI9yvYdQhQ_HaKI1CRm';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
