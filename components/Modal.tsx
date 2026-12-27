import React from "react";
import Modal from "react-modal";

const CustomModal = ({ isOpen, onRequestClose, label, children }) => {
  return (
    <Modal
      isOpen={isOpen}
      contentLabel={label}
      // The dialog is portalled into <body>, so hiding the app would hide it
      // too. react-modal sets aria-modal, which covers the page behind.
      ariaHideApp={false}
      onRequestClose={onRequestClose}
      style={{
        overlay: {
          backgroundColor: "rgba(0, 0, 0, 0.6)",
          zIndex: 100,
          margin: "0",
          padding: "0",
        },
        content: {
          inset: "16px",
          width: "fit-content",
          height: "fit-content",
          margin: "auto",
          border: "none",
          padding: "0",
          backgroundColor: "rgba(0, 0, 0, 0)",
        },
      }}
    >
      {children}
    </Modal>
  );
};

export default CustomModal;
