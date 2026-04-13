import './globals.css'
 
export const metadata = {
  title: 'PneumoNet — AI Pneumonia Detection',
  description: 'Deep Learning chest X-ray analysis with ResNet50 & Grad-CAM',
}
 
export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}