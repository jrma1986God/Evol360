# EvalPro 360 🚀

Sistema de Evaluación de Desempeño — Multi-empresa

## Despliegue rápido en Netlify

### Opción 1 — Arrastrar y soltar (más fácil)
```bash
npm install
npm run build
# Sube la carpeta /dist a netlify.com/drop
```

### Opción 2 — GitHub + Netlify CI/CD (recomendado)
```bash
git init
git add .
git commit -m "EvalPro 360 initial commit"
git remote add origin https://github.com/TU_USUARIO/evalpro360.git
git push -u origin main
# Conecta el repo en app.netlify.com → New site from Git
```

### Comandos de desarrollo
```bash
npm install   # Instalar dependencias
npm run dev   # Servidor local http://localhost:5173
npm run build # Compilar para producción → carpeta dist/
```

### Configuración Netlify
- Build command: `npm run build`
- Publish directory: `dist`
- El archivo `netlify.toml` ya configura todo automáticamente.

## Stack
- React 18 + Vite 6
- Recharts (gráficas)
- Netlify (hosting)
