import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://cikwkitqvqqlmmfknosj.supabase.co';
const supabaseKey = 'sb_publishable_TCMBrNBiuiJsAQcMUgAMpQ_LGE9aIuA';

const supabase = createClient(supabaseUrl, supabaseKey);

async function seedCandidate() {
    const { data, error } = await supabase
        .from('candidates')
        .insert([
            {
                license_number: 'DL-1234-5678',
                centre_code: 'TC-0001',
                status: 'pending'
            }
        ])
        .select();

    if (error) {
        if (error.code === '23505') {
            console.log('Candidate already exists!');
        } else {
            console.error('Error inserting candidate:', error);
        }
    } else {
        console.log('Successfully inserted candidate:', data);
    }
}

seedCandidate();
