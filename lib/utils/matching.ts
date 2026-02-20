// Simple TF-IDF / Cosine Similarity matching approach
const stopWords = new Set([
    "a", "an", "and", "are", "as", "at", "be", "but", "by", "for", "if", "in", "into", "is",
    "it", "no", "not", "of", "on", "or", "such", "that", "the", "their", "then", "there",
    "these", "they", "this", "to", "was", "will", "with", "from", "your", "you", "we", "our"
]);

function tokenize(text: string): string[] {
    if (!text) return [];
    return text
        .toLowerCase()
        .replace(/[^\w\s]/g, " ")
        .split(/\s+/)
        .filter((word) => word.length > 2 && !stopWords.has(word));
}

function computeTermFrequency(tokens: string[]): Record<string, number> {
    const tf: Record<string, number> = {};
    for (const token of tokens) {
        tf[token] = (tf[token] || 0) + 1;
    }
    // Normalize
    const total = tokens.length || 1;
    for (const key in tf) {
        tf[key] = tf[key] / total;
    }
    return tf;
}

export function calculateMatchScore(resumeText: string, jobText: string): number {
    const resumeTokens = tokenize(resumeText);
    const jobTokens = tokenize(jobText);

    if (jobTokens.length === 0 || resumeTokens.length === 0) return 0;

    const resumeTf = computeTermFrequency(resumeTokens);
    const jobTf = computeTermFrequency(jobTokens);

    // Compute simple combination of keyword intersection and cosine similarity of term frequencies
    const uniqueJobTokens = new Set(jobTokens);
    let matchedKeywords = 0;

    for (const token of uniqueJobTokens) {
        if (resumeTf[token]) {
            matchedKeywords++;
        }
    }

    const keywordScore = matchedKeywords / uniqueJobTokens.size;

    // Cosine Similarity
    let dotProduct = 0;
    let normResume = 0;
    let normJob = 0;

    const allTokens = new Set([...Object.keys(resumeTf), ...Object.keys(jobTf)]);

    for (const token of allTokens) {
        const rVal = resumeTf[token] || 0;
        const jVal = jobTf[token] || 0;
        dotProduct += rVal * jVal;
        normResume += rVal * rVal;
        normJob += jVal * jVal;
    }

    const denominator = Math.sqrt(normResume) * Math.sqrt(normJob);
    const cosineSimilarity = denominator === 0 ? 0 : dotProduct / denominator;

    // Weight them 50% keyword presence, + 50% frequency distribution (cosine sim)
    const finalScore = keywordScore * 0.5 + cosineSimilarity * 0.5;

    // Convert to 0-100% scale
    return Math.min(100, Math.round(finalScore * 100));
}
