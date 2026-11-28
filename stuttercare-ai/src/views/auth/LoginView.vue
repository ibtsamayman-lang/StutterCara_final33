<style scoped>
.screen {
  width: 100%;
  max-width: 460px;
  margin: 0 auto;
  padding: 32px;
  background: #ffffff;
  border: 1px solid #e2d9f7;
  border-radius: 24px;
  box-shadow: 0 10px 30px rgba(155, 135, 232, 0.12);
  color: #1e1540;
  box-sizing: border-box;
}

h1 {
  font-size: 1.85rem;
  font-weight: 800;
  color: #1e1540;
  margin: 6px 0 8px;
  line-height: 1.25;
}

.back {
  background: transparent;
  border: 0;
  padding: 0;
  margin-bottom: 14px;
  color: #9b87e8;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.intro {
  color: #777087;
  font-size: 0.92rem;
  line-height: 1.6;
  margin-bottom: 24px;
}

.fields {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 20px;
}

.err {
  color: #be123c;
  background: #fff1f2;
  border: 1px solid #fecdd3;
  border-radius: 10px;
  padding: 10px 12px;
  margin: 0 0 12px;
  font-size: 0.84rem;
  line-height: 1.5;
}

.ok {
  color: #1c7a53;
  background: #edf9f3;
  border: 1px solid #bce8d2;
  border-radius: 10px;
  padding: 10px 12px;
  margin: 0 0 14px;
  font-size: 0.84rem;
  font-weight: 700;
  line-height: 1.5;
}

.foot {
  color: #5d5580;
  text-align: center;
  font-size: 0.88rem;
  margin-top: 14px;
}

.link {
  color: #765bd0;
  font-weight: 700;
  text-decoration: none;
}

.link:hover {
  text-decoration: underline;
}

.screen :deep(button[type="submit"]) {
  width: 100%;
  min-height: 48px;
  border-radius: 12px;
  font-weight: 800;
}

@media (max-width: 520px) {
  .screen {
    padding: 24px 18px;
    border-radius: 18px;
  }

  h1 {
    font-size: 1.6rem;
  }
}
</style>