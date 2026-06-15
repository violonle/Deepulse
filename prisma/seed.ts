import { PrismaClient, SignalCategory } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // ============================================================
  // Sources (20)
  // ============================================================
  const sources = [
    { name: "TechCrunch", rssUrl: "https://techcrunch.com/feed/", homepageUrl: "https://techcrunch.com", country: "US" },
    { name: "The Verge", rssUrl: "https://www.theverge.com/rss/index.xml", homepageUrl: "https://www.theverge.com", country: "US" },
    { name: "Ars Technica", rssUrl: "https://feeds.arstechnica.com/arstechnica/index", homepageUrl: "https://arstechnica.com", country: "US" },
    { name: "Hacker News (Best)", rssUrl: "https://hnrss.org/best", homepageUrl: "https://news.ycombinator.com", country: "US" },
    { name: "Reuters Tech", rssUrl: "https://www.reuters.com/arc/outboundfeeds/rss/", homepageUrl: "https://www.reuters.com/technology", country: "US" },
    { name: "Bloomberg Tech", rssUrl: "https://feeds.bloomberg.com/technology/news.rss", homepageUrl: "https://www.bloomberg.com/technology", country: "US" },
    { name: "MIT Tech Review", rssUrl: "https://www.technologyreview.com/feed/", homepageUrl: "https://www.technologyreview.com", country: "US" },
    { name: "Wired", rssUrl: "https://www.wired.com/feed/rss", homepageUrl: "https://www.wired.com", country: "US" },
    { name: "Electrek", rssUrl: "https://electrek.co/feed/", homepageUrl: "https://electrek.co", country: "US" },
    { name: "CleanTechnica", rssUrl: "https://cleantechnica.com/feed/", homepageUrl: "https://cleantechnica.com", country: "US" },
    { name: "SpaceNews", rssUrl: "https://spacenews.com/feed/", homepageUrl: "https://spacenews.com", country: "US" },
    { name: "SemiAnalysis", rssUrl: "https://semianalysis.com/feed/", homepageUrl: "https://semianalysis.com", country: "US" },
    { name: "OpenAI Blog", rssUrl: "https://openai.com/blog/rss.xml", homepageUrl: "https://openai.com/blog", country: "US" },
    { name: "Anthropic News", rssUrl: "https://www.anthropic.com/rss.xml", homepageUrl: "https://www.anthropic.com/news", country: "US" },
    { name: "Tesla Blog", rssUrl: "https://www.tesla.com/blog/feed", homepageUrl: "https://www.tesla.com/blog", country: "US" },
    { name: "Nvidia Blog", rssUrl: "https://blogs.nvidia.com/feed/", homepageUrl: "https://blogs.nvidia.com", country: "US" },
    { name: "IEEE Spectrum", rssUrl: "https://spectrum.ieee.org/feeds/feed.rss", homepageUrl: "https://spectrum.ieee.org", country: "US" },
    { name: "Nature", rssUrl: "https://www.nature.com/nature.rss", homepageUrl: "https://www.nature.com", country: "UK" },
    { name: "36Kr", rssUrl: "https://36kr.com/feed", homepageUrl: "https://36kr.com", country: "CN" },
    { name: "AI News", rssUrl: "https://www.artificialintelligence-news.com/feed/", homepageUrl: "https://www.artificialintelligence-news.com", country: "UK" },
  ];

  for (const source of sources) {
    await prisma.source.upsert({
      where: { rssUrl: source.rssUrl },
      update: {},
      create: source,
    });
  }
  console.log(`Seeded ${sources.length} sources`);

  // ============================================================
  // Topics (30)
  // ============================================================
  const topics: { name: string; slug: string; category: SignalCategory; description: string }[] = [
    { name: "OpenAI", slug: "openai", category: "ai", description: "OpenAI AI research and products" },
    { name: "Anthropic", slug: "anthropic", category: "ai", description: "Anthropic AI safety and Claude" },
    { name: "Google Gemini", slug: "google-gemini", category: "ai", description: "Google Gemini AI models" },
    { name: "Meta AI", slug: "meta-ai", category: "ai", description: "Meta AI research and Llama models" },
    { name: "AI Agents", slug: "ai-agents", category: "ai", description: "Autonomous AI agent systems" },
    { name: "LLM Infrastructure", slug: "llm-infrastructure", category: "ai", description: "Large language model infrastructure" },
    { name: "Tesla", slug: "tesla", category: "ev", description: "Tesla electric vehicles and energy" },
    { name: "BYD", slug: "byd", category: "ev", description: "BYD electric vehicles" },
    { name: "Rivian", slug: "rivian", category: "ev", description: "Rivian electric vehicles" },
    { name: "Battery Tech", slug: "battery-tech", category: "ev", description: "Battery technology advances" },
    { name: "Charging Network", slug: "charging-network", category: "ev", description: "EV charging infrastructure" },
    { name: "Solar Energy", slug: "solar-energy", category: "energy", description: "Solar power technology" },
    { name: "Wind Energy", slug: "wind-energy", category: "energy", description: "Wind power technology" },
    { name: "Nuclear Energy", slug: "nuclear-energy", category: "energy", description: "Nuclear power and fusion" },
    { name: "Energy Storage", slug: "energy-storage", category: "energy", description: "Grid-scale energy storage" },
    { name: "Smart Grid", slug: "smart-grid", category: "energy", description: "Smart grid technology" },
    { name: "Carbon Capture", slug: "carbon-capture", category: "climate_tech", description: "Carbon capture and storage" },
    { name: "Climate Finance", slug: "climate-finance", category: "climate_tech", description: "Climate-related financial instruments" },
    { name: "Industrial Robots", slug: "industrial-robots", category: "robotics", description: "Industrial automation robots" },
    { name: "Humanoid Robots", slug: "humanoid-robots", category: "robotics", description: "Humanoid robot development" },
    { name: "Nvidia", slug: "nvidia", category: "semiconductors", description: "Nvidia GPU and AI chips" },
    { name: "AMD", slug: "amd", category: "semiconductors", description: "AMD processors and GPUs" },
    { name: "TSMC", slug: "tsmc", category: "semiconductors", description: "TSMC semiconductor manufacturing" },
    { name: "Intel", slug: "intel", category: "semiconductors", description: "Intel processors and foundry" },
    { name: "ASML", slug: "asml", category: "semiconductors", description: "ASML lithography machines" },
    { name: "SpaceX", slug: "spacex", category: "space", description: "SpaceX launch and Starship" },
    { name: "Rocket Lab", slug: "rocket-lab", category: "space", description: "Rocket Lab small launch vehicles" },
    { name: "Blue Origin", slug: "blue-origin", category: "space", description: "Blue Origin space systems" },
    { name: "Satellite Tech", slug: "satellite-tech", category: "space", description: "Satellite technology and constellations" },
    { name: "Launch Systems", slug: "launch-systems", category: "space", description: "Launch vehicle development" },
  ];

  for (const topic of topics) {
    await prisma.topic.upsert({
      where: { slug: topic.slug },
      update: {},
      create: topic,
    });
  }
  console.log(`Seeded ${topics.length} topics`);

  // ============================================================
  // Trends (10)
  // ============================================================
  const trends: { name: string; slug: string; category: SignalCategory; description: string }[] = [
    { name: "AI Agents", slug: "ai-agents", category: "ai", description: "Rise of autonomous AI agent systems" },
    { name: "LLM Scaling", slug: "llm-scaling", category: "ai", description: "Scaling laws and larger models" },
    { name: "Robotaxis", slug: "robotaxis", category: "ev", description: "Autonomous ride-hailing vehicles" },
    { name: "Solid State Batteries", slug: "solid-state-batteries", category: "ev", description: "Next-generation solid-state battery tech" },
    { name: "Small Modular Reactors", slug: "small-modular-reactors", category: "energy", description: "Compact nuclear reactor technology" },
    { name: "Grid-Scale Storage", slug: "grid-scale-storage", category: "energy", description: "Large-scale energy storage systems" },
    { name: "Carbon Markets", slug: "carbon-markets", category: "climate_tech", description: "Carbon credit trading systems" },
    { name: "Humanoid Robotics", slug: "humanoid-robotics", category: "robotics", description: "Human-form robots for general tasks" },
    { name: "AI Chips", slug: "ai-chips", category: "semiconductors", description: "Specialized AI accelerator hardware" },
    { name: "Reusable Rockets", slug: "reusable-rockets", category: "space", description: "Reusable launch vehicle technology" },
  ];

  for (const trend of trends) {
    await prisma.trend.upsert({
      where: { slug: trend.slug },
      update: {},
      create: trend,
    });
  }
  console.log(`Seeded ${trends.length} trends`);

  console.log("Seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
