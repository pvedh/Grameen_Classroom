export default function FeaturedVideo({ video }) {
  if (!video?.embedUrl) return null;
  return <section className="featured-video card">
    <div className="featured-video-copy">
      <div className="eyebrow">AI VIDEO PICK</div>
      <h2>Best match for this lesson</h2>
      <p>Selected from the available YouTube results using topic relevance, your learning profile, engagement and a practical learning length.</p>
      <div className="featured-meta">
        <span>🎥 YouTube</span>
        {video.metadata?.channel && <span>{video.metadata.channel}</span>}
        {video.aiScore != null && <span>AI match {Math.round(video.aiScore)}%</span>}
      </div>
      <a className="button-link primary" href={video.url} target="_blank" rel="noreferrer">Open on YouTube ↗</a>
    </div>
    <div className="video-frame-wrap">
      <iframe src={video.embedUrl} title={video.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
    </div>
  </section>;
}
