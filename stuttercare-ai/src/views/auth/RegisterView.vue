<style scoped>
.auth-split-page {
  display: flex;
  min-height: 100vh;
  min-height: 100dvh;
  width: 100%;
  background-color: #ffffff;
}

.auth-split-page *,
.auth-split-page *::before,
.auth-split-page *::after {
  box-sizing: border-box;
}

.auth-sidebar {
  flex: 1 1 0;
  min-width: 0;
  background: linear-gradient(135deg, #f7f3ff 0%, #ecdffc 100%);
  padding: 40px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-inline-end: 1px solid #e2d9f7;
  position: relative;
  overflow: hidden;
}

.brand-title {
  font-weight: 800;
  font-size: 1.25rem;
  color: #1e1540;
  letter-spacing: -0.02em;
}

.visual-hero-art {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 220px;
  margin: 20px 0;
  flex-shrink: 0;
}

.orbit-circle {
  position: absolute;
  width: 190px;
  height: 190px;
  border: 1.5px dashed rgba(155, 135, 232, 0.4);
  border-radius: 50%;
  animation: spinSlow 20s linear infinite;
}

@keyframes spinSlow {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.sparkle {
  position: absolute;
  color: #9b87e8;
  font-size: 1.2rem;
}

.star-1 {
  top: 10px;
  left: 30px;
  font-size: 1.5rem;
}

.star-2 {
  top: 30px;
  right: 40px;
  color: #b892ff;
}

.star-3 {
  bottom: 20px;
  right: 70px;
}

.audio-card-box {
  width: 130px;
  height: 130px;
  background: #ffffff;
  border-radius: 28px;
  box-shadow: 0 12px 30px rgba(155, 135, 232, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 2;
  border: 1px solid rgba(226, 217, 247, 0.6);
}

.wave-bars {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 45px;
}

.wave-bars span {
  display: block;
  width: 4px;
  border-radius: 4px;
}

.wave-bars span.p {
  background: #9b87e8;
  height: 60%;
}

.wave-bars span.y {
  background: #ffe680;
  height: 80%;
}

.wave-bars span.p:nth-child(3) { height: 95%; }
.wave-bars span.y:nth-child(4) { height: 70%; }
.wave-bars span.p:nth-child(5) { height: 40%; }
.wave-bars span.y:nth-child(6) { height: 85%; }
.wave-bars span.p:nth-child(7) { height: 100%; }
.wave-bars span.y:nth-child(8) { height: 65%; }

.mini-heart-badge {
  position: absolute;
  bottom: 15px;
  left: 60px;
  width: 36px;
  height: 36px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 6px 16px rgba(155, 135, 232, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #d6455d;
  font-size: 0.9rem;
  z-index: 3;
}

.sidebar-content h2 {
  font-size: clamp(1.7rem, 2.3vw, 2.2rem);
  color: #1e1540;
  margin: 0 0 10px;
  line-height: 1.2;
  font-weight: 800;
}

.sidebar-content p {
  color: #5d5580;
  font-size: 1rem;
  line-height: 1.5;
  margin: 0;
}

.footer-tag {
  display: inline-block;
  padding: 6px 14px;
  background: rgba(155, 135, 232, 0.15);
  color: #2a1a5e;
  border-radius: 99px;
  font-weight: 700;
  font-size: 0.82rem;
}

/* Form */
.auth-form-container {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 30px 20px;
  background-color: var(--lav-soft, #f3edff);
  overflow-y: auto;
}

.auth-form-card {
  width: 100%;
  max-width: 460px;
  min-width: 0;
  background: #ffffff;
  padding: 32px;
  border-radius: 24px;
  box-shadow: 0 10px 30px rgba(155, 135, 232, 0.12);
  border: 1px solid #e2d9f7;
}

.back-btn {
  background: none;
  border: 0;
  font: inherit;
  font-weight: 700;
  color: #9b87e8;
  padding: 0;
  margin-bottom: 12px;
  cursor: pointer;
  display: inline-block;
}

h1 {
  font-size: clamp(1.55rem, 2.5vw, 1.85rem);
  font-weight: 800;
  color: #1e1540;
  margin: 0 0 18px;
  line-height: 1.25;
}

.roles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(105px, 1fr));
  gap: 8px;
  margin-bottom: 18px;
  width: 100%;
}

.roles button {
  min-width: 0;
  padding: 10px 8px;
  border: 1px solid #e2d9f7;
  border-radius: 12px;
  background: #fff;
  color: #1e1540;
  font: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.25;
  cursor: pointer;
  transition: all 0.18s ease;
  overflow-wrap: anywhere;
}

.roles button.on {
  background: #9b87e8;
  border-color: #9b87e8;
  color: #fff;
}

.fields {
  margin-bottom: 20px;
  width: 100%;
  min-width: 0;
}

/* Password requirements styling */
.password-help {
  background: #fbfaff;
  border: 1px solid #e2d9f7;
  border-radius: 12px;
  padding: 12px 14px;
  margin-top: -10px;
  margin-bottom: 16px;
}

.password-help-title {
  font-size: 0.85rem;
  font-weight: 800;
  color: #1e1540;
  margin: 0 0 10px;
}

.password-rules {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 7px;
}

.password-rules li {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #777087;
  font-size: 0.8rem;
  line-height: 1.35;
  transition: color 0.2s ease;
}

.password-rules li.met {
  color: #21865b;
}

.rule-icon {
  width: 17px;
  height: 17px;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  flex-shrink: 0;
}

.password-success {
  color: #21865b;
  font-size: 0.8rem;
  font-weight: 700;
  margin: 10px 0 0;
}

.consent-section {
  margin: 0 0 16px;
}

.consent-label {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  color: #5d5580;
  font-size: 0.82rem;
  line-height: 1.5;
  cursor: pointer;
}

.consent-label span {
  min-width: 0;
}

.consent-label input {
  width: 16px;
  height: 16px;
  margin-top: 2px;
  accent-color: #9b87e8;
  flex-shrink: 0;
  cursor: pointer;
}

.consent-error {
  color: #d6455d;
  font-size: 0.78rem;
  margin: 6px 0 0;
}

.server-error {
  background: #fff1f2;
  border: 1px solid #fecdd3;
  color: #be123c;
  border-radius: 10px;
  padding: 11px 13px;
  font-size: 0.85rem;
  line-height: 1.5;
  margin-bottom: 12px;
}

.submit-btn {
  width: 100%;
  margin-top: 6px;
}

.foot {
  text-align: center;
  margin-top: 16px;
  font-size: 0.85rem;
}

@media (max-width: 900px) {
  .auth-sidebar {
    display: none;
  }

  .auth-split-page {
    background-color: var(--lav-soft, #f3edff);
  }
}

@media (max-width: 520px) {
  .auth-form-container {
    padding: 20px 14px;
  }

  .auth-form-card {
    padding: 22px 18px;
    border-radius: 20px;
  }
}
</style>