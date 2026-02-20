"use server";

import * as cheerio from "cheerio";

interface LogoResult {
    logoUrl: string | null;
    companyName: string | null;
    error?: string;
}

export async function fetchLogoFromUrl(url: string): Promise<LogoResult> {
    try {
        if (!url) {
            return { logoUrl: null, companyName: null, error: "URL is required" };
        }

        let hostname: string;
        try {
            hostname = new URL(url).hostname;
        } catch (e) {
            return { logoUrl: null, companyName: null, error: "Invalid URL" };
        }

        const googleFavicon = `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`;

        // We will try to scrape first to see if we can get a better "brand" logo from apple-touch-icon
        // If scrape fails or yields nothing good, we default to Google S2.

        let bestLogo: string | null = null;
        let companyName: string | null = null;
        let isHighQuality = false;

        try {
            // Short timeout for scraping
            const response = await fetch(url, {
                headers: {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
                },
                signal: AbortSignal.timeout(3000),
            });

            if (response.ok) {
                const html = await response.text();
                const $ = cheerio.load(html);

                // Priority 1: Apple Touch Icons (High Res)
                const appleIcon = $('link[rel="apple-touch-icon"]').attr("href") ||
                    $('link[rel="apple-touch-icon-precomposed"]').attr("href");

                if (appleIcon) {
                    bestLogo = appleIcon;
                    isHighQuality = true;
                } else {
                    // Priority 2: Standard Icons
                    const icon = $('link[rel="icon"]').first().attr("href") ||
                        $('link[rel="shortcut icon"]').attr("href");

                    bestLogo = icon || null;
                }

                // Normalize scraped URL
                if (bestLogo && !bestLogo.startsWith("http")) {
                    try {
                        const origin = new URL(url).origin;
                        // Handle absolute paths starting with //
                        if (bestLogo.startsWith("//")) {
                            bestLogo = "https:" + bestLogo;
                        } else if (bestLogo.startsWith("/")) {
                            bestLogo = origin + bestLogo;
                        } else {
                            // relative path
                            bestLogo = new URL(bestLogo, origin + new URL(url).pathname).toString();
                        }
                    } catch (e) { }
                }

                // Get Company Name
                companyName = $('meta[property="og:site_name"]').attr("content") || null;

                if (!companyName) {
                    const title = $('title').text();
                    if (title) {
                        const separator = title.includes('|') ? '|' : (title.includes(' at ') ? ' at ' : (title.includes(' - ') ? '-' : null));
                        if (separator) {
                            const parts = title.split(separator);
                            if (separator === ' at ') {
                                companyName = parts[parts.length - 1].trim();
                            } else {
                                companyName = parts.reduce((a, b) => a.length < b.length ? a : b).trim();
                            }
                        } else {
                            companyName = title.trim();
                        }
                    }
                }
            }
        } catch (e) {
            // Scrape failed, ignore
        }

        // Decision:
        // If we found a high-quality scraped logo (apple-touch-icon), use it.
        // Otherwise, prefer Google S2 (128px) as it's usually better than a standard favicon.
        // Unless Google S2 is null? No, it's a URL string.

        const finalLogo = (isHighQuality && bestLogo) ? bestLogo : googleFavicon;

        return {
            logoUrl: finalLogo,
            companyName: companyName || hostname.split('.')[0]
        };

    } catch (error) {
        console.error("Error fetching logo:", error);
        // Fallback to Google S2
        try {
            const hostname = new URL(url).hostname;
            return {
                logoUrl: `https://www.google.com/s2/favicons?domain=${hostname}&sz=128`,
                companyName: null
            };
        } catch (e) {
            return { logoUrl: null, companyName: null, error: "Failed to process" };
        }
    }
}
