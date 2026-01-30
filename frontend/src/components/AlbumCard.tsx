import React, { useState } from 'react';
import type { Album } from '../types';
import '../styles/AlbumCard.css';

interface AlbumCardProps {
  album: Album;
  onClick: (album: Album) => void;
}

export const AlbumCard: React.FC<AlbumCardProps> = ({ album, onClick }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="album-card" onClick={() => onClick(album)}>
      <div className="album-image-container">
        {!imageError ? (
          <img
            src={album.image_url}
            alt={album.title}
            className="album-image"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="album-image album-image-placeholder">
            <div className="placeholder-content">
              <span className="placeholder-icon">🎵</span>
              <span className="placeholder-text">{album.title}</span>
            </div>
          </div>
        )}
        <div className="album-rating-badge">
          {album.average_rating > 0 && (
            <span className="rating">⭐ {album.average_rating.toFixed(1)}</span>
          )}
        </div>
      </div>
      <div className="album-info">
        <h3 className="album-title">{album.title}</h3>
        <p className="album-artists">
          {album.artists.map((a) => a.name).join(', ')}
        </p>
        <p className="album-year">{new Date(album.release_date).getFullYear()}</p>
      </div>
    </div>
  );
};
