import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!LOVABLE_API_KEY || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('Missing required environment variables');
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Get papers without embeddings
    const { data: papers, error: fetchError } = await supabase
      .from('papers')
      .select('id, title, abstract, title_translated, abstract_translated')
      .is('embedding', null)
      .limit(50);

    if (fetchError) throw fetchError;

    console.log(`Processing ${papers?.length || 0} papers for embedding generation`);

    let processedCount = 0;
    for (const paper of papers || []) {
      try {
        // Combine title and abstract for embedding
        const text = `${paper.title || ''} ${paper.abstract || ''} ${paper.title_translated || ''} ${paper.abstract_translated || ''}`.trim();
        
        if (!text) continue;

        // Generate embedding using Lovable AI
        const embeddingResponse = await fetch('https://ai.gateway.lovable.dev/v1/embeddings', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${LOVABLE_API_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            input: text,
            model: 'text-embedding-3-small',
          }),
        });

        if (!embeddingResponse.ok) {
          console.error(`Failed to generate embedding for paper ${paper.id}`);
          continue;
        }

        const embeddingData = await embeddingResponse.json();
        const embedding = embeddingData.data[0].embedding;

        // Update paper with embedding
        const { error: updateError } = await supabase
          .from('papers')
          .update({ embedding })
          .eq('id', paper.id);

        if (updateError) {
          console.error(`Failed to update paper ${paper.id}:`, updateError);
        } else {
          processedCount++;
        }
      } catch (err) {
        console.error(`Error processing paper ${paper.id}:`, err);
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        processed: processedCount,
        total: papers?.length || 0
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in generate-embeddings:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      }
    );
  }
});
