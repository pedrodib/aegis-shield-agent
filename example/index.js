const express = require('express');
const axios = require('axios');
const _ = require('lodash');

const app = express();
const port = 3000;

// Using lodash with potential prototype pollution risk
const userConfig = { name: 'John', role: 'user' };
const defaultConfig = { role: 'guest', admin: false };

// This pattern is vulnerable in lodash < 4.17.21
const merged = _.defaultsDeep(userConfig, defaultConfig);

app.get('/', (req, res) => {
  res.json({ message: 'Vulnerable example app', config: merged });
});

// Using axios with potential SSRF risk
app.get('/fetch/:url', async (req, res) => {
  try {
    // This could be vulnerable to SSRF in axios < 0.21.1
    const response = await axios.get(decodeURIComponent(req.params.url));
    res.json({ data: response.data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`Vulnerable app running on http://localhost:${port}`);
});
