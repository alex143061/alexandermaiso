// "WP Leads" -> "wp-leads". Used for page anchors.
export const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
