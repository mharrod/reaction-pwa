body {
  margin: 0;
  font-family: Arial, sans-serif;
  background-color: black;
  color: white;
  overflow: hidden;
}

#settings {
  background: #222;
  padding: 1em;
  display: none;
  flex-direction: column;
  align-items: center;
}

#settings.visible {
  display: flex;
}

.color-option {
  display: inline-block;
  margin: 0 10px;
}

label {
  margin: 0.5em;
  display: inline-block;
}

#flash {
  font-size: clamp(2rem, 10vw, 6rem);
  font-weight: bold;
  color: white;
  text-align: center;
  padding: 1rem;
  word-wrap: break-word;
  overflow-wrap: break-word;
  white-space: normal;
  max-width: 90vw;
  margin: auto;
  line-height: 1.2;
}


button {
  padding: 0.6em 1.2em;
  font-size: 1rem;
  margin: 1em 0.5em 0 0.5em;
}

#menuBtn, #stopBtn {
  position: absolute;
  z-index: 10;
  background: rgba(0, 0, 0, 0.6);
  border: none;
  color: white;
  padding: 0.5em 1em;
  font-size: 1.5rem;
  cursor: pointer;
}

#menuBtn {
  top: 10px;
  left: 10px;
}

#stopBtn {
  bottom: 10px;
  left: 10px;
  font-size: 1rem;
}
