// src/pages/Portfolio/Portfolio.jsx
import React, { useState, useEffect } from 'react';
import './Portfolio.css';

// ── Hook de role ──
function useRole() {
  const [role, setRole] = useState(() => localStorage.getItem('ups_active_role') || 'proprietario')
  useEffect(() => {
    const handler = () => setRole(localStorage.getItem('ups_active_role') || 'proprietario')
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [])
  return role
}

const MOCK_IMAGES = [
  { id: 1, url: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?q=80&w=600&auto=format&fit=crop', title: 'Corte Fade Moderno' },
  { id: 2, url: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?q=80&w=600&auto=format&fit=crop', title: 'Degradê na Navalha' },
  { id: 3, url: 'https://images.unsplash.com/photo-1512864084360-7c0c4d0a0845?q=80&w=600&auto=format&fit=crop', title: 'Barba Terapia' },
  { id: 4, url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?q=80&w=600&auto=format&fit=crop', title: 'Corte Clássico Executivo' },
  { id: 5, url: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?q=80&w=600&auto=format&fit=crop', title: 'Pompadour Styling' },
  { id: 6, url: 'https://images.unsplash.com/photo-1532710093739-9470ac1d4e5b?q=80&w=600&auto=format&fit=crop', title: 'Finalização Premium' },
];

export default function Portfolio() {
  const role = useRole();
  const [images, setImages] = useState(MOCK_IMAGES);
  const [isDragging, setIsDragging] = useState(false);

  // Handlers para o drag and drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    // Simular upload de arquivo: na prática usariamos um FileReader e enviaríamos para a API
    alert('Upload simulado com sucesso!');
  };

  const handleDelete = (id) => {
    if(window.confirm('Tem certeza que deseja excluir esta foto do seu portfólio?')) {
      setImages(images.filter(img => img.id !== id));
    }
  };

  const handleExpand = (url) => {
    // Para simplificar a experiência, podemos apenas abrir em uma nova aba, ou usar um modal
    window.open(url, '_blank');
  };

  return (
    <div className="portfolio-page">
      <header className="portfolio-header">
        {role === 'proprietario' ? (
          <>
            <h2>Galeria da Barbearia</h2>
            <p>Adicione fotos do ambiente, fachada e estrutura para atrair mais clientes.</p>
          </>
        ) : (
          <>
            <h2>Meu Portfólio</h2>
            <p>Mostre seus melhores cortes e estilos.</p>
          </>
        )}
      </header>

      {/* Área de Upload (Dropzone) */}
      <section 
        className={`dropzone ${isDragging ? 'dropzone--active' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-upload').click()}
      >
        <input 
          type="file" 
          id="file-upload" 
          hidden 
          accept="image/png, image/jpeg" 
          onChange={() => alert('Upload simulado via input!')} 
        />
        <div className="dropzone-content">
          <span className="dropzone-icon">☁️</span>
          <h3>Arraste fotos do corte aqui ou clique para selecionar</h3>
          <p className="dropzone-hint">Tamanho máximo: 5MB. Formatos: JPG, PNG</p>
        </div>
      </section>

      {/* Galeria de Cortes */}
      <section className="portfolio-gallery">
        {images.length === 0 ? (
          <div className="portfolio-empty">
            <p>Seu portfólio está vazio. Comece a enviar fotos dos seus cortes!</p>
          </div>
        ) : (
          <div className="gallery-grid">
            {images.map(img => (
              <div key={img.id} className="gallery-item">
                <img src={img.url} alt={img.title} className="gallery-image" loading="lazy" />
                <div className="gallery-overlay">
                  <button 
                    className="gallery-btn gallery-btn--delete" 
                    onClick={(e) => { e.stopPropagation(); handleDelete(img.id); }}
                    title="Excluir"
                  >
                    🗑️
                  </button>
                  <button 
                    className="gallery-btn gallery-btn--expand" 
                    onClick={(e) => { e.stopPropagation(); handleExpand(img.url); }}
                    title="Ampliar"
                  >
                    🔍
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
