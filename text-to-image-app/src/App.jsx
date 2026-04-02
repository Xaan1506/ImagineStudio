import React, { useState } from 'react';
import './index.css';

function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsGenerating(true);
    setImageUrl(null);

    try {
      const response = await fetch(
        "https://router.huggingface.co/hf-inference/models/stabilityai/stable-diffusion-xl-base-1.0",
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({ inputs: prompt }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to generate image. The model might be loading.");
      }

      const blob = await response.blob();
      const loadedImageUrl = URL.createObjectURL(blob);
      setImageUrl(loadedImageUrl);
      setIsGenerating(false);

    } catch (error) {
      console.error(error);
      setIsGenerating(false);
      alert("Failed to generate image. Please try again or check your prompt.");
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>ImagineStudio</h1>
        <p>Transform your words into stunning artwork instantly</p>
      </header>

      <main>
        <section className="input-section">
          <form className="input-wrapper" onSubmit={handleGenerate}>
            <input
              type="text"
              className="prompt-input"
              placeholder="Describe what you want to see (e.g., A futuristic city in neon lights)..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isGenerating}
            />
            <button 
              type="submit" 
              className="generate-btn"
              disabled={!prompt.trim() || isGenerating}
            >
              {isGenerating ? (
                <>
                  <span
                    className="btn-spinner"
                    style={{
                      display: 'inline-block',
                      width: '16px',
                      height: '16px',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: 'white',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite'
                    }}
                  ></span>
                  Generating...
                </>
              ) : (
                'Generate Image'
              )}
            </button>
          </form>
        </section>

        <section
          className={`image-display ${imageUrl ? 'has-image' : ''}`}
          style={{ marginTop: '2rem' }}
        >
          {isGenerating ? (
            <div className="loading-indicator">
              <div className="spinner"></div>
              <div className="loading-text">Crafting your masterpiece...</div>
            </div>
          ) : imageUrl ? (
            <img
              src={imageUrl}
              alt={prompt}
              className="generated-image"
            />
          ) : (
            <div className="placeholder">
              <div className="placeholder-icon">✨</div>
              <p>Your generated image will appear here</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;