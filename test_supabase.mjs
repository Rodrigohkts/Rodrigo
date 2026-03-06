import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ndbtdmwuaozrsiwqqdzx.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5kYnRkbXd1YW96cnNpd3FxZHp4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE5NTgxMjMsImV4cCI6MjA4NzUzNDEyM30.9kd_YHrw9v2ThnBL4vpiuiB6JAnIbR_JFEqs-tH55FU';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testConnection() {
    console.log('Testing connection to Supabase...');
    const { data, error } = await supabase
        .from('guests')
        .select('*')
        .limit(1);

    if (error) {
        console.error('Error connecting to guests table:', error.message);
    } else {
        console.log('Successfully connected to guests table! Data:', data);
    }
}

testConnection();
