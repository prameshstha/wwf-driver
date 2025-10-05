import { useState } from 'react';

export default function PhotoCapture({ onSave, onCancel }) {
  const [photo, setPhoto] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setPhoto(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraCapture = async () => {
    setLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      // For demo purposes, we'll simulate camera capture
      // In a real app, you'd show the camera feed and capture a photo
      setTimeout(() => {
        stream.getTracks().forEach(track => track.stop());
        
        // Simulate captured photo with a placeholder
        const canvas = document.createElement('canvas');
        canvas.width = 400;
        canvas.height = 300;
        const ctx = canvas.getContext('2d');
        
        // Create gradient background
        const gradient = ctx.createLinearGradient(0, 0, 400, 300);
        gradient.addColorStop(0, '#f0f0f0');
        gradient.addColorStop(1, '#e0e0e0');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 400, 300);
        
        // Add text
        ctx.fillStyle = '#666';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Demo Photo Captured', 200, 140);
        ctx.fillText(new Date().toLocaleString(), 200, 170);
        
        setPhoto(canvas.toDataURL());
        setLoading(false);
      }, 2000);
    } catch (error) {
      alert('Camera access denied or not available');
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (photo) {
      onSave(photo);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Delivery Photo</h2>
          <p className="text-sm text-gray-600">Take a photo as proof of delivery</p>
        </div>

        <div className="p-4">
          {photo ? (
            <div className="mb-4">
              <img 
                src={photo} 
                alt="Delivery proof" 
                className="w-full h-48 object-cover rounded-lg border border-gray-300"
              />
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-4">
              <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="text-gray-500">No photo selected</p>
            </div>
          )}

          <div className="space-y-3 mb-4">
            <button
              onClick={handleCameraCapture}
              disabled={loading}
              className="w-full btn-primary"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Accessing Camera...
                </>
              ) : (
                'Take Photo'
              )}
            </button>
            
            <label className="w-full btn-secondary block text-center cursor-pointer">
              Choose from Gallery
              <input
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!photo}
              className={`flex-1 btn-primary ${!photo ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Save Photo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}