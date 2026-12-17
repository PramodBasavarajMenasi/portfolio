import Hero from "@/components/hero/Hero";
import SiteHeader from "@/components/SiteHeader";
import Projects from "@/components/projects/Projects";
import Contributions from "@/components/projects/Contributions";
import Experience from "@/components/Experience";
import Featured from "@/components/Featured";
import SectionHeader, { Section } from "@/components/SectionHeader";
import { getHub, getStars, getVideos } from "@/lib/fetchers";
import Hub, { HubTotals } from "@/components/hub/Hub";
import Contact, { Footer } from "@/components/contact/Contact";
import { getEntries } from "@/lib/blog";
import { AllPostsLink, LatestPosts, YouTubeBlock } from "@/components/Writing";

export const revalidate = 86400;

export default async function Home() {
  const [entries, hub, stars, videos] = await Promise.all([getEntries(), getHub(), getStars(), getVideos()]);

  return (
    <>
      <SiteHeader />

      <main id="main" className="container-site">
        <Hero />

        <Section id="experience" labelledBy="experience-title">
          <SectionHeader
            id="experience-title"
            label="Experience"
            title="Where I've worked"
            description="Internships and programs, most recent first."
          />
          <Experience />
        </Section>

        <Section id="siftwise" labelledBy="siftwise-title">
          <SectionHeader
            id="siftwise-title"
            label="Featured project"
            title="Run only the tests your change can break."
            description="siftwise, my main open-source project, tested on real CI history."
          />
          <Featured stars={stars} />
        </Section>

        <Section id="work" labelledBy="work-title">
          <SectionHeader
            id="work-title"
            label="Projects"
            title="Things I've built"
            description="AI and ML, agents and RL, and hardware. Open any card for the full story."
          />
          <Projects stars={stars} />
          <Contributions />
        </Section>

        <Section id="writing" labelledBy="writing-title">
          <SectionHeader
            id="writing-title"
            label="Writing"
            title="Notes from building"
            description="Release notes, deep dives and how-tos, from this site and dev.to."
          >
            <AllPostsLink />
          </SectionHeader>
          <LatestPosts entries={entries} />
          <YouTubeBlock videos={videos} />
        </Section>

        <Section id="hub" labelledBy="hub-title">
          <SectionHeader
            id="hub-title"
            label="Hugging Face"
            title="Datasets and models"
            description="What I've published on the Hugging Face Hub, with live download counts."
          >
            <HubTotals hub={hub} />
          </SectionHeader>
          <Hub hub={hub} />
        </Section>

        {/* The contact card is its own closing section */}
        <section aria-labelledby="contact-title" className="pt-18 sm:pt-30">
          <div id="contact" className="scroll-mt-[88px]">
            <Contact />
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
