import Image from 'next/image';
import approvedStories from '@/data/approved-stories.json';

export type CustomerStory = { id: string; quote: string; name: string; context?: string; photoUrl?: string; rating?: number; verifiedPurchase?: boolean };
const storiesFromStudio: CustomerStory[] = approvedStories;

export default function CustomerStories({ stories = storiesFromStudio }: { stories?: CustomerStory[] }) {
  if (!stories.length) return null;
  return <section className="home-stories" aria-labelledby="home-stories-title">
    <header><div><span>Customer stories</span><h2 id="home-stories-title">Loved by our customers</h2></div></header>
    <div className="home-stories__rail" aria-label="Customer testimonials">{stories.map((story) => <article key={story.id}>{story.rating && Number.isInteger(story.rating) && story.rating >= 1 && story.rating <= 5 ? <span aria-label={story.rating + ' out of 5 stars'}>{'★'.repeat(story.rating)}</span> : null}<p>“{story.quote}”</p><footer>{story.photoUrl ? <Image src={story.photoUrl} alt="" width={46} height={46} unoptimized /> : <span aria-hidden="true">{story.name.slice(0, 1)}</span>}<div><strong>{story.name}</strong>{story.context && <small>{story.context}</small>}{story.verifiedPurchase && <small>Verified purchase</small>}</div></footer></article>)}</div>
  </section>;
}
