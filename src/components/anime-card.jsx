import Link from 'next/link';

export default function AnimeCard({ anime }) {
  return (
    <Link href={`/anime/${anime.slug}`} className="anime-card">
      <div className="poster-wrap">
        {anime.poster_url ? <img src={anime.poster_url} alt={`Poster ${anime.title}`} loading="lazy" /> : <div className="poster-placeholder">WIBUDESU</div>}
        <span className="anime-status">{anime.status || 'Anime'}</span>
      </div>
      <div className="anime-card-info">
        <h3>{anime.title}</h3>
        <p>{anime.release_year || 'Tahun tidak diketahui'} <span>•</span> {anime.type || 'TV'}</p>
      </div>
    </Link>
  );
}
