import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET() {
  const today = new Date().toISOString().split('T')[0];
  try {
    const { data } = await supabaseAdmin()
      .from('afm_checkins')
      .select('*')
      .eq('checkin_date', today)
      .maybeSingle();
    return NextResponse.json({ checkin: data ?? null });
  } catch {
    return NextResponse.json({ checkin: null });
  }
}

export async function POST(req: NextRequest) {
  const { energy_level, mood_level } = await req.json();
  const today = new Date().toISOString().split('T')[0];
  try {
    const { data, error } = await supabaseAdmin()
      .from('afm_checkins')
      .upsert({ checkin_date: today, energy_level, mood_level }, { onConflict: 'checkin_date' })
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ checkin: data });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
