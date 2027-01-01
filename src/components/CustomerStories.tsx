import Image from 'next/image';

export type CustomerStory = { id: string; quote: string; name: string; context?: string; photoUrl?: string };
const EMPTY_STORIES: CustomerStory[] = [];

export default function CustomerStories({ stories = EMPTY_STORIES }: { stories?: CustomerStory[] }) {
  if (!stories.length) return null;
  return <section className="home-stories" aria-labelledby="home-stories-title">
    <header><div><span>Customer stories</span><h2 id="home-stories-title">Art that becomes part of life.</h2></div><p>Named stories and customer photographs are published only after permission.</p></header>
    <div className="home-stories__rail" aria-label="Customer testimonials">{stories.map((story) => <article key={story.id}><p>“{story.quote}”</p><footer>{story.photoUrl ? <Image src={story.photoUrl} alt="" width={46} height={46} unoptimized /> : <span aria-hidden="true">{story.name.slice(0, 1)}</span>}<div><strong>{story.name}</strong>{story.context && <small>{story.context}</small>}</div></footer></article>)}</div>
  </section>;
}
