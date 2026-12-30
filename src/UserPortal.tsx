
/* HOME NAIJA — User Dashboard and Profile */

.hn-portal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 99999;
  width: 100%;
  height: 100%;
  min-height: 100dvh;
  padding: 20px;
  background: rgba(5, 25, 17, 0.78);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
  box-sizing: border-box;
}

.hn-portal-shell {
  width: 100%;
  max-width: 1150px;
  max-height: calc(100dvh - 40px);
  min-height: 500px;
  display: flex;
  flex-direction: column;
  background: #f7faf8;
  color: #153d2d;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.3);
  font-family: "DM Sans", Arial, sans-serif;
}

.hn-portal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 22px 26px;
  background: #123d2b;
  color: #ffffff;
}

.hn-portal-identity {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.hn-portal-avatar {
  width: 55px;
  height: 55px;
  flex-shrink: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #d4af37;
  color: #123d2b;
  font-size: 20px;
  font-weight: 800;
}

.hn-portal-title {
  margin: 0 0 6px;
  font-size: 22px;
  font-weight: 800;
  color: #ffffff;
}

.hn-portal-sub {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  color: #dce9e1;
  font-size: 12px;
}

.hn-role-pill {
  display: inline-flex;
  align-items: center;
  padding: 5px 10px;
  border-radius: 30px;
  background: #e7f1e9;
  color: #123d2b;
  font-size: 12px;
  font-weight: 700;
  text-transform: capitalize;
}

.hn-portal-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 9px;
}

.hn-portal-btn {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 7px;
  min-height: 39px;
  padding: 9px 14px;
  border: 1px solid transparent;
  border-radius: 9px;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s ease;
}

.hn-portal-btn:hover {
  transform: translateY(-1px);
  filter: brightness(0.96);
}

.hn-portal-btn-primary {
  background: #123d2b;
  color: #ffffff;
}

.hn-portal-btn-gold {
  background: #d4af37;
  color: #123d2b;
}

.hn-portal-btn-danger {
  background: #a83232;
  color: #ffffff;
}

.hn-portal-btn-ghost {
  background: transparent;
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.45);
}

.hn-portal-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.hn-portal-tabs {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 13px 20px;
  background: #ffffff;
  border-bottom: 1px solid #e0eae3;
  overflow-x: auto;
  flex-shrink: 0;
}

.hn-portal-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 11px 14px;
  border: 1px solid #e0eae3;
  border-radius: 9px;
  background: #ffffff;
  color: #345b47;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
}

.hn-portal-tab:hover {
  background: #f0f6f1;
}

.hn-portal-tab.active {
  background: #123d2b;
  border-color: #123d2b;
  color: #ffffff;
}

.hn-portal-body {
  flex: 1;
  min-height: 0;
  padding: 24px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.hn-portal-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.hn-portal-stat {
  padding: 20px;
  border: 1px solid #e1ebe4;
  border-radius: 13px;
  background: #ffffff;
}

.hn-portal-stat span {
  display: block;
  margin-bottom: 9px;
  color: #60796a;
  font-size: 13px;
}

.hn-portal-stat strong {
  color: #123d2b;
  font-size: 29px;
}

.hn-portal-card {
  margin-bottom: 16px;
  padding: 20px;
  border: 1px solid #e1ebe4;
  border-radius: 13px;
  background: #ffffff;
  box-shadow: 0 3px 12px rgba(18, 61, 43, 0.035);
}

.hn-portal-card h3 {
  color: #123d2b;
  font-size: 18px;
}

.hn-portal-body input,
.hn-portal-body select,
.hn-portal-body textarea {
  box-sizing: border-box;
  max-width: 100%;
  font: inherit;
  color: #193c2c;
  background: #ffffff;
}

.hn-portal-body input:focus,
.hn-portal-body select:focus,
.hn-portal-body textarea:focus {
  outline: 2px solid rgba(212, 175, 55, 0.45);
  border-color: #c49b25 !important;
}

.hn-chat-layout {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  min-height: 390px;
  border: 1px solid #e1ebe4;
  border-radius: 13px;
  overflow: hidden;
  background: #ffffff;
}

.hn-chat-contacts {
  border-right: 1px solid #e1ebe4;
  padding: 12px;
  background: #f8fbf9;
  overflow-y: auto;
}

.hn-chat-contact {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 100%;
  padding: 12px;
  margin-bottom: 6px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: #153d2d;
  text-align: left;
  cursor: pointer;
}

.hn-chat-contact:hover,
.hn-chat-contact.active {
  background: #e8f2eb;
  border-color: #cbded0;
}

.hn-chat-thread-panel {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.hn-chat-messages {
  flex: 1;
  min-height: 260px;
  padding: 18px;
  overflow-y: auto;
  background: #ffffff;
}

.hn-chat-bubble {
  width: fit-content;
  max-width: 78%;
  margin-bottom: 12px;
  padding: 11px 14px;
  border-radius: 12px;
  background: #edf3ef;
  color: #193c2c;
  overflow-wrap: anywhere;
}

.hn-chat-bubble.mine {
  margin-left: auto;
  background: #123d2b;
  color: #ffffff;
}

.hn-chat-form {
  display: flex;
  gap: 9px;
  padding: 12px;
  border-top: 1px solid #e1ebe4;
}

.hn-chat-form input {
  flex: 1;
  min-width: 0;
  padding: 11px;
  border: 1px solid #cddbd3;
  border-radius: 9px;
}

@media (max-width: 700px) {
  .hn-portal-backdrop {
    padding: 0;
    align-items: stretch;
  }

  .hn-portal-shell {
    width: 100%;
    max-width: none;
    max-height: 100dvh;
    min-height: 100dvh;
    border-radius: 0;
  }

  .hn-portal-header {
    align-items: flex-start;
    flex-direction: column;
    padding: 17px;
  }

  .hn-portal-title {
    font-size: 19px;
  }

  .hn-portal-actions {
    width: 100%;
  }

  .hn-portal-actions .hn-portal-btn {
    flex: 1;
  }

  .hn-portal-tabs {
    padding: 10px;
  }

  .hn-portal-body {
    padding: 14px;
  }

  .hn-portal-stats {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .hn-portal-stat {
    padding: 15px;
  }

  .hn-chat-layout {
    grid-template-columns: 1fr;
  }

  .hn-chat-contacts {
    max-height: 160px;
    border-right: 0;
    border-bottom: 1px solid #e1ebe4;
  }

  .hn-chat-form {
    flex-wrap: wrap;
  }

  .hn-chat-form input {
    flex-basis: 100%;
  }
}
