import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { source } = await req.json();
    const FIRECRAWL_API_KEY = Deno.env.get('FIRECRAWL_API_KEY');
    const MICROSOFT_TRANSLATE_KEY = Deno.env.get('MICROSOFT_TRANSLATE_KEY');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!FIRECRAWL_API_KEY) {
      throw new Error('FIRECRAWL_API_KEY not configured');
    }

    const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    // Create scraping job record
    const { data: job, error: jobError } = await supabase
      .from('scraping_jobs')
      .insert({
        source,
        status: 'running',
        papers_found: 0
      })
      .select()
      .single();

    if (jobError) throw jobError;

    console.log('Starting scrape job:', job.id, 'for source:', source);

    // Load source-specific config (keywords, etc.) to focus scraping
    const { data: sourceRows } = await supabase
      .from('scraping_sources')
      .select('config')
      .eq('base_url', source)
      .limit(1);

    const sourceConfig = Array.isArray(sourceRows) && sourceRows.length > 0 ? (sourceRows[0] as any)?.config : null;
    const effectiveKeywords: string[] = Array.isArray(sourceConfig?.keywords) && sourceConfig.keywords.length
      ? sourceConfig.keywords
      : [
          'atom interferometry',
          'atom interferometer',
          'cold atom interferometry',
          'quantum interferometry',
          'matter-wave interferometry',
          'Bose-Einstein condensate interferometer'
        ];
    console.log('Keyword filter active:', effectiveKeywords);
    let filteredOutCount = 0;

    // Start Firecrawl scraping
    const crawlResponse = await fetch('https://api.firecrawl.dev/v1/crawl', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: source,
        limit: 50,
        scrapeOptions: {
          formats: ['markdown', 'html'],
          onlyMainContent: true,
        }
      })
    });

    if (!crawlResponse.ok) {
      const errorText = await crawlResponse.text();
      throw new Error(`Firecrawl API error: ${errorText}`);
    }

    const crawlData = await crawlResponse.json();
    console.log('Crawl initiated:', crawlData);

    // Poll for results
    const jobId = crawlData.id;
    let completed = false;
    let attempts = 0;
    const maxAttempts = 30;

    while (!completed && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
      
      const statusResponse = await fetch(`https://api.firecrawl.dev/v1/crawl/${jobId}`, {
        headers: {
          'Authorization': `Bearer ${FIRECRAWL_API_KEY}`,
        }
      });

      const statusData = await statusResponse.json();
      console.log('Crawl status:', statusData.status, 'Completed:', statusData.completed, 'Total:', statusData.total);

      if (statusData.status === 'completed') {
        completed = true;
        
        // Process scraped data
        const scrapedPages = statusData.data || [];
        let papersInserted = 0;

        for (const page of scrapedPages) {
          try {
            // Extract paper information from markdown content
            const content = page.markdown || page.html || '';
            const metadata = page.metadata || {};
            
            // Basic extraction logic - this should be enhanced based on actual source format
            const titleMatch = content.match(/^#\s+(.+)$/m);
            const title = titleMatch ? titleMatch[1] : metadata.title || 'Untitled';
            
            // Extract abstract (typically after "Abstract" heading)
            const abstractMatch = content.match(/##?\s*Abstract\s*\n+([^\n#]+)/i);
            const abstract = abstractMatch ? abstractMatch[1].trim() : content.substring(0, 500);

            // Keyword relevance filtering (focus on atom interferometry and configured terms)
            const combinedForFilter = `${title} ${abstract}`.toLowerCase();
            const matchesKeywords = (effectiveKeywords || []).some((k: string) => combinedForFilter.includes(String(k).toLowerCase()));
            if (!matchesKeywords) {
              filteredOutCount++;
              continue; // Skip non-relevant pages
            }

            // Detect language (simple check for non-ASCII characters)
            const hasNonAscii = /[^\x00-\x7F]/.test(title + abstract);
            const language = hasNonAscii ? 'zh' : 'en'; // Default to Chinese if non-ASCII, else English
            
            // Translate if needed
            let titleTranslated = null;
            let abstractTranslated = null;

            if (language !== 'en' && MICROSOFT_TRANSLATE_KEY) {
              // Translate title
              const titleTranslateResponse = await fetch(
                `https://api.cognitive.microsofttranslator.com/translate?api-version=3.0&to=en`,
                {
                  method: 'POST',
                  headers: {
                    'Ocp-Apim-Subscription-Key': MICROSOFT_TRANSLATE_KEY,
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify([{ text: title }]),
                }
              );
              const titleTranslateData = await titleTranslateResponse.json();
              titleTranslated = titleTranslateData[0]?.translations[0]?.text;

              // Translate abstract
              if (abstract) {
                const abstractTranslateResponse = await fetch(
                  `https://api.cognitive.microsofttranslator.com/translate?api-version=3.0&to=en`,
                  {
                    method: 'POST',
                    headers: {
                      'Ocp-Apim-Subscription-Key': MICROSOFT_TRANSLATE_KEY,
                      'Content-Type': 'application/json',
                    },
                    body: JSON.stringify([{ text: abstract }]),
                  }
                );
                const abstractTranslateData = await abstractTranslateResponse.json();
                abstractTranslated = abstractTranslateData[0]?.translations[0]?.text;
              }
            }

            // Insert paper into database with enum-safe language handling
            const payload = {
              title,
              title_translated: titleTranslated,
              abstract,
              abstract_translated: abstractTranslated,
              language,
              source_url: page.url,
              has_dataset: content.toLowerCase().includes('dataset') || content.toLowerCase().includes('data availability'),
              journal: metadata.siteName || null,
            };

            let insertOk = false;
            let { error: insertError } = await supabase.from('papers').insert(payload);
            if (insertError) {
              console.error('Error inserting paper:', insertError);
              const msg = (insertError as any)?.message || '';
              if (msg.includes('invalid input value for enum language_code')) {
                console.log('Retrying insert with language="en" due to enum mismatch');
                const fallbackPayload = { ...payload, language: 'en' };
                const { error: retryError } = await supabase.from('papers').insert(fallbackPayload);
                if (retryError) {
                  console.error('Retry insert also failed:', retryError);
                } else {
                  insertOk = true;
                }
              }
            } else {
              insertOk = true;
            }

            if (insertOk) {
              papersInserted++;
            }
          } catch (pageError) {
            console.error('Error processing page:', pageError);
          }
        }

        // Update job status
        await supabase
          .from('scraping_jobs')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
            papers_found: papersInserted,
          })
          .eq('id', job.id);

        return new Response(
          JSON.stringify({
            success: true,
            jobId: job.id,
            papersFound: papersInserted,
            filteredOut: filteredOutCount,
            keywords: effectiveKeywords,
            message: `Inserted ${papersInserted} papers (filtered ${filteredOutCount} by keywords)`
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      attempts++;
    }

    // Timeout
    await supabase
      .from('scraping_jobs')
      .update({
        status: 'failed',
        completed_at: new Date().toISOString(),
        errors: { message: 'Scraping timeout' }
      })
      .eq('id', job.id);

    return new Response(
      JSON.stringify({ success: false, error: 'Scraping timeout' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 408 }
    );

  } catch (error) {
    console.error('Error in scrape-papers function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
