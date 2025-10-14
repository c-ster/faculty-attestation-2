interface Paper {
  id: string;
  title: string;
  title_translated?: string;
  abstract?: string;
  abstract_translated?: string;
  language: string;
  publication_date?: string;
  journal?: string;
  doi?: string;
  arxiv_id?: string;
  has_dataset?: boolean;
  source_url?: string;
}

export const exportToCSV = (papers: Paper[]): void => {
  const headers = [
    'Title',
    'Title (Translated)',
    'Abstract',
    'Abstract (Translated)',
    'Language',
    'Publication Date',
    'Journal',
    'DOI',
    'ArXiv ID',
    'Has Dataset',
    'Source URL'
  ];

  const csvContent = [
    headers.join(','),
    ...papers.map(paper => [
      `"${(paper.title || '').replace(/"/g, '""')}"`,
      `"${(paper.title_translated || '').replace(/"/g, '""')}"`,
      `"${(paper.abstract || '').replace(/"/g, '""')}"`,
      `"${(paper.abstract_translated || '').replace(/"/g, '""')}"`,
      paper.language,
      paper.publication_date || '',
      `"${(paper.journal || '').replace(/"/g, '""')}"`,
      paper.doi || '',
      paper.arxiv_id || '',
      paper.has_dataset ? 'Yes' : 'No',
      paper.source_url || ''
    ].join(','))
  ].join('\n');

  downloadFile(csvContent, 'research-papers.csv', 'text/csv');
};

export const exportToBibTeX = (papers: Paper[]): void => {
  const bibEntries = papers.map((paper, index) => {
    const citeKey = paper.arxiv_id || paper.doi || `paper${index + 1}`;
    const title = paper.title_translated || paper.title;
    const year = paper.publication_date ? new Date(paper.publication_date).getFullYear() : '';
    
    let entry = `@article{${citeKey},\n`;
    entry += `  title = {${title}},\n`;
    
    if (paper.journal) {
      entry += `  journal = {${paper.journal}},\n`;
    }
    
    if (year) {
      entry += `  year = {${year}},\n`;
    }
    
    if (paper.doi) {
      entry += `  doi = {${paper.doi}},\n`;
    }
    
    if (paper.arxiv_id) {
      entry += `  arxivId = {${paper.arxiv_id}},\n`;
    }
    
    if (paper.source_url) {
      entry += `  url = {${paper.source_url}},\n`;
    }
    
    if (paper.abstract_translated || paper.abstract) {
      const abstract = (paper.abstract_translated || paper.abstract || '').replace(/\n/g, ' ');
      entry += `  abstract = {${abstract}},\n`;
    }
    
    entry += `  language = {${paper.language}}\n`;
    entry += `}\n`;
    
    return entry;
  });

  const bibContent = bibEntries.join('\n');
  downloadFile(bibContent, 'research-papers.bib', 'application/x-bibtex');
};

export const exportToJSON = (papers: Paper[]): void => {
  const jsonContent = JSON.stringify(papers, null, 2);
  downloadFile(jsonContent, 'research-papers.json', 'application/json');
};

const downloadFile = (content: string, filename: string, mimeType: string): void => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
