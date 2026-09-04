import { useEffect, useRef } from "react";

const Modal = ({ isOpen, onClose, children }) => {
  const modalRef = useRef(null);

  // Fermer en cliquant à l'extérieur
  useEffect(() => {
  const handleClickOutside = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };
  if (isOpen) {
    // Délai minimal pour laisser l'événement d'ouverture se terminer
    const timer = setTimeout(() => {
      document.addEventListener("mousedown", handleClickOutside);
    }, 0);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mousedown", handleClickOutside);
      document.body.style.overflow = "auto";
    };
  }
  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
    document.body.style.overflow = "auto";
  };
}, [isOpen, onClose]);
  // Fermer avec Echap
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
    }
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(0,0,0,0.5)",
      zIndex: 1000,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
    }}>
      <div
        ref={modalRef}
        style={{
          background: "white",
          borderRadius: "16px",
          maxWidth: "1200px",
          width: "100%",
          maxHeight: "90vh",
          overflow: "auto",
          boxShadow: "0 20px 25px -5px rgba(0,0,0,0.2)",
          position: "relative",
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: "sticky",
            top: "12px",
            right: "12px",
            float: "right",
            background: "white",
            border: "1px solid #e2e8f0",
            borderRadius: "999px",
            width: "32px",
            height: "32px",
            fontSize: "18px",
            cursor: "pointer",
            margin: "12px 12px 0 0",
            zIndex: 10,
          }}
        >
          ✕
        </button>
        <div style={{ padding: "24px" }}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;