import React, { useState} from 'react';
import '../css/RouteInputModal.css';

const RouteInputModal = ({ isOpen, onClose, onSave, initialInstruction = "" , initialRouteName = ""}) => {
  const [instruction, setInstruction] = useState(initialInstruction);
  const [routeName, setRouteName] = useState(initialRouteName);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(routeName ,instruction);
    setInstruction("");
    setRouteName("");
  };

  const handleClose = () => {
    onClose();
    setInstruction("");
    setRouteName("");
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>Enter Route Name</h2>
        <input
          type="text"
          value={routeName}
          onChange={(e) => setRouteName(e.target.value)}
          placeholder="Enter route name"
          className="modal-input" 
        />
        <h2>Enter Route Instructions</h2>
        <textarea
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          placeholder="Enter detailed instructions here..."
          rows="10"
          className="modal-textarea"
        />
        <div className="modal-actions">
          <button onClick={handleSave} className="modal-button modal-button-save">Save</button>
          <button onClick={handleClose} className="modal-button modal-button-cancel">Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default RouteInputModal;