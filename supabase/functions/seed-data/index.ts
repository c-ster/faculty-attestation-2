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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    console.log("Seeding sample atom interferometry papers...");

    // Sample papers data
    const samplePapers = [
      {
        title: "High-Precision Atom Interferometry with Strontium",
        title_translated: "用锶实现高精度原子干涉仪",
        abstract: "We demonstrate a high-precision atom interferometer using ultracold strontium atoms, achieving unprecedented sensitivity for gravitational wave detection and dark matter searches.",
        abstract_translated: "我们展示了一种使用超冷锶原子的高精度原子干涉仪，在引力波探测和暗物质搜索方面实现了前所未有的灵敏度。",
        doi: "10.1038/s41567-2025-01234-5",
        language: "cn",
        publication_date: "2025-09-15",
        journal: "Nature Physics",
        source_url: "https://arxiv.org/abs/example1",
        has_dataset: true,
        translation_confidence: 0.95
      },
      {
        title: "Quantum Sensing Applications in Gravitational Wave Detection",
        title_translated: "重力波検出における量子センシング応用",
        abstract: "This work explores novel applications of quantum sensing techniques in next-generation gravitational wave detectors, demonstrating improved strain sensitivity through atom interferometry.",
        abstract_translated: "この研究は、次世代重力波検出器における量子センシング技術の新しい応用を探求し、原子干渉法による歪み感度の改善を実証しています。",
        doi: "10.1103/PhysRevLett.135.123456",
        language: "jp",
        publication_date: "2025-08-22",
        journal: "Physical Review Letters",
        source_url: "https://arxiv.org/abs/example2",
        has_dataset: false,
        translation_confidence: 0.92
      },
      {
        title: "Compact Rubidium Interferometer for Navigation Systems",
        title_translated: "Компактный рубидиевый интерферометр для навигационных систем",
        abstract: "We present a miniaturized rubidium atom interferometer suitable for precision navigation and geodesy applications, with significantly reduced size and power consumption.",
        abstract_translated: "Мы представляем миниатюрный интерферометр на атомах рубидия, подходящий для приложений точной навигации и геодезии, со значительно уменьшенными размерами и энергопотреблением.",
        doi: "10.1007/s00340-2025-7890-1",
        language: "ru",
        publication_date: "2025-10-05",
        journal: "Applied Physics B",
        source_url: "https://arxiv.org/abs/example3",
        has_dataset: true,
        translation_confidence: 0.89
      },
      {
        title: "Advances in Cold Atom Interferometry for Fundamental Physics",
        abstract: "Recent developments in cold atom interferometry enable precision tests of fundamental physics, including searches for new forces and measurements of fundamental constants.",
        doi: "10.1126/science.2025.01",
        language: "en",
        publication_date: "2025-07-10",
        journal: "Science",
        source_url: "https://arxiv.org/abs/example4",
        has_dataset: true,
        translation_confidence: null
      },
      {
        title: "Interférométrie atomique pour la détection de matière noire",
        title_translated: "Atom Interferometry for Dark Matter Detection",
        abstract: "Nous proposons une nouvelle approche utilisant l'interférométrie atomique pour la recherche directe de matière noire ultralegère, avec une sensibilité améliorée dans la gamme des basses fréquences.",
        abstract_translated: "We propose a new approach using atom interferometry for direct detection of ultralight dark matter, with improved sensitivity in the low-frequency range.",
        doi: "10.1103/PhysRevD.110.012345",
        language: "fr",
        publication_date: "2025-06-18",
        journal: "Physical Review D",
        source_url: "https://arxiv.org/abs/example5",
        has_dataset: false,
        translation_confidence: 0.94
      }
    ];

    // Insert papers
    const { data: insertedPapers, error: papersError } = await supabase
      .from('papers')
      .insert(samplePapers)
      .select();

    if (papersError) {
      console.error("Error inserting papers:", papersError);
      throw papersError;
    }

    console.log(`Inserted ${insertedPapers?.length} papers successfully`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `Seeded ${insertedPapers?.length} research papers`,
        papers: insertedPapers
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error("Error in seed-data:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
