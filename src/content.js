// All copy lives here, taken from the Nandi 21Tech company profile.
// Edit this file; no component changes needed.

// The wordmark is BRAND.left + fox head + BRAND.right.
export const BRAND = { left: 'Nandi', right: '21Tech', legal: 'Nandi 21Tech', location: 'India' }

// Fill these in to show them in the footer. Empty values are left off the page.
export const CONTACT_EMAIL = 'rohityerra21@gmail.com'
export const CONTACT_PHONE = ''

// The site's full address, such as 'https://www.example.com'. Search engines and link previews
// need it: it turns on the canonical link, the sharing picture and sitemap.xml.
export const SITE_URL = 'https://yandapallisai.github.io/nandhi-21-tech'

// What search results and shared links show. See seo.js.
export const SEO = {
  title: 'Nandi 21Tech | Custom Software and Embedded Systems',
  description: 'Nandi 21Tech builds custom software, embedded devices and machine learning systems: web apps, real-time dashboards, IoT and sensor integration. Based in India.',
  imageAlt: 'Nandi 21Tech: a pencil sketch of a laptop, a phone and small electronic devices',
}

export const NAV = [
  ['Work', '#work'],
  ['Services', '#services'],
  ['Process', '#process'],
]

export const INTRO = 'We design, develop and integrate intelligent software and hardware systems.'

// Shown once the pencil sketch has become the finished product.
export const HERO_CAPTION = 'From first sketch to finished product.'

export const HERO_STACK = ['Java', 'Python', 'React', 'ESP32', 'STM32', 'MySQL', 'Docker']

export const STATEMENT = {
  notes: [
    ['Software and hardware', 'under one roof'],
    ['Real-time data systems', 'from sensor to screen'],
    ['Custom-built', 'not one-size-fits-all'],
  ],
  lines: ['Engineering intelligence.', 'Building technology.'],
}

// Shown under the section title while the interfaces are dummies. Remove it with them.
export const SCREENS_NOTE = 'Sample screens with made-up data.'

// `screens` picks a set of dummy interfaces from Screens.jsx: 'pressure', 'testdb' or 'predict'.
export const PROJECTS = [
  {
    title: 'Real-time data acquisition and visualization',
    body: 'Network-connected pressure scanners, read live. The system parses binary packets over TCP, extracts timestamps and streams readings to interactive charts over WebSockets.',
    tags: ['Java', 'Jetty', 'TCP/UDP', 'WebSockets', 'Plotly.js'],
    screens: 'pressure',
  },
  {
    title: 'Static test database management',
    body: 'One platform for test and sensor requisitions, with multi-level approvals, role-based access, calibration tracking and reporting. It has supported more than 5,000 requisitions.',
    tags: ['Java', 'PHP', 'MySQL', 'JavaScript'],
    screens: 'testdb',
  },
  {
    title: 'Predicting missing sensor data',
    body: 'Machine learning models that estimate missing pressure measurements from the other available sensors, evaluated with RMSE, MAE and R².',
    tags: ['Python', 'Scikit-learn', 'Random Forest', 'Gradient Boosting'],
    screens: 'predict',
  },
]

export const MORE_PROJECTS = [
  {
    title: 'RFID sensor and equipment management',
    body: 'Identifies sensors and engineering equipment by tag, retrieves their details and sends the data wirelessly.',
    tags: ['Arduino', 'RFID', 'RC522'],
  },
  {
    title: 'Automatic relay control',
    body: 'An embedded control system for automated relay operation and electronic switching.',
    tags: ['Arduino', 'Embedded C'],
  },
  {
    title: 'Embedded voice communication',
    status: 'Prototype',
    body: 'Digital microphone input and DAC audio output over I2S, linked by Wi-Fi.',
    tags: ['ESP32', 'I2S', 'INMP441', 'PCM5102A'],
  },
  {
    title: 'Camera monitoring and control',
    status: 'Concept',
    body: 'Camera configuration, image enhancement, zoom, focus and PTZ control, with recording and object tracking.',
    tags: ['JavaScript', 'Network cameras'],
  },
  {
    title: 'Runway camera simulation and tracking',
    status: 'Concept',
    body: 'Camera placement, field-of-view coverage, target trajectories and automated PTZ tracking in 3D.',
    tags: ['Python', 'Computer vision', 'Simulation'],
  },
]

export const SERVICES = [
  {
    name: 'Software',
    body: 'Full-stack web applications, enterprise software and dashboards, with the servers and databases behind them.',
    tags: ['Web applications', 'Enterprise software', 'Dashboards', 'REST APIs', 'Databases', 'Self-hosting', 'Linux servers', 'Containers'],
  },
  {
    name: 'Hardware',
    body: 'Embedded electronics, sensor interfacing, data acquisition and control, integrated with the software that uses them.',
    tags: ['Embedded systems', 'IoT', 'Sensors', 'Data acquisition', 'Relay control', 'RFID', 'Wireless', 'Audio'],
  },
  {
    name: 'Intelligence',
    body: 'Machine learning, computer vision and simulation applied to engineering problems.',
    tags: ['Predictive analytics', 'Machine learning', 'Anomaly detection', 'Computer vision', 'PTZ simulation', 'Object tracking'],
  },
]

export const PROCESS = {
  title: 'From requirement to running system.',
  steps: [
    ['Requirements', 'Understand the problem and engineering requirements.'],
    ['Architecture', 'Design the software, hardware and communication architecture.'],
    ['Development', 'Build the components and integrate the subsystems.'],
    ['Testing', 'Validate functionality, performance and reliability.'],
    ['Deployment', 'Deploy and configure the solution.'],
    ['Maintenance', 'Improve, monitor and maintain the system.'],
  ],
  // What the fox says while dragging each step, and once it is standing on it.
  jokes: [
    ['So, what do we need?', 'To reach those grapes. Got it.'],
    ['This looked lighter on paper.', 'Solid plan!'],
    ['Heave… ho… compile…', 'It works on my stair.'],
    ['Wait. Is that a bug?', 'Not any more.'],
    ['Who pressed deploy?!', 'We’re live!'],
    ['Nearly… there…', 'All running. And they’re sweet!'],
  ],
}

export const INDUSTRIES = [
  'Industrial automation', 'Aerospace and engineering', 'Research and development', 'Manufacturing',
  'IoT and connected devices', 'Data acquisition and monitoring', 'Enterprise software', 'Smart infrastructure',
]

export const CLOSING = {
  title: 'Let’s build something intelligent.',
  body: 'Bring an engineering challenge, an automation requirement or an idea for a new technology product. We can help turn it into a working solution.',
}
