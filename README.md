# NeuroScan - Brain MRI Stroke Diagnostic System

Ein Machine-Learning-basiertes System zur automatisierten Diagnose von Schlaganfällen (ischämisch/hämorrhagisch) aus Gehirn-MRT-Scans.

## Systemanforderungen

- **Python**: 3.9 oder höher
- **Node.js**: 18.x oder höher (für Frontend)
- **RAM**: Mindestens 8 GB empfohlen (16 GB für Training)
- **Festplatte**: ~2 GB freier Speicher für Dependencies + Modelle

## Installation

### 1. Backend (Python) Setup

#### Linux / Mac:

```bash
# Projekt klonen/entpacken
cd /path/to/Bachelorarbeit

python3 -m venv venv

source venv/bin/activate

pip install --upgrade pip
pip install -r requirements.txt
```

#### Windows:

```powershell

cd D:\Bachelorarbeit

python -m venv venv

.\venv\Scripts\Activate.ps1

python -m pip install --upgrade pip
pip install -r requirements.txt
```

**Hinweis**: Falls `pip` nicht gefunden wird, installiere Python von [python.org](https://www.python.org/downloads/) und aktiviere "Add Python to PATH" während der Installation.

### 2. Frontend (Node.js/React) Setup

#### Linux / Mac / Windows:

```bash
cd web-ui

npm install
```

**Hinweis**: Falls `npm` nicht gefunden wird, installiere Node.js von [nodejs.org](https://nodejs.org/).

### 3. Datenbank-Pfad konfigurieren

Das System sucht automatisch nach dem `database`-Ordner relativ zum Projekt-Root:

```
Bachelorarbeit/
├── api/
├── database/
│   ├── ischämisch/
│   │   └── SOOP_combined/
│   └── Hämorrhagie/
│       ├── CQ500/
│       └── PHE-SICH-CT-IDS/
└── web-ui/
```

**Optional**: Falls die Datenbank an einem anderen Ort liegt, setze die Umgebungsvariable:

```bash
# Linux/Mac
export NEUROSCAN_DATA_PATH=/path/to/database

# Windows (PowerShell)
$env:NEUROSCAN_DATA_PATH = "D:\path\to\database"

# Windows (CMD)
set NEUROSCAN_DATA_PATH=D:\path\to\database
```

## Ausführung

### Backend starten

#### Linux / Mac:

```bash
# Virtual Environment aktivieren (falls nicht aktiv)
source venv/bin/activate

# In das api-Verzeichnis wechseln
cd api

# Server starten
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

#### Windows:

```powershell
# Virtual Environment aktivieren (falls nicht aktiv)
.\venv\Scripts\Activate.ps1

# In das api-Verzeichnis wechseln
cd api

# Server starten
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Der Backend-Server läuft jetzt auf: `http://127.0.0.1:8000`

### Frontend starten

#### Linux / Mac / Windows:

```bash
cd web-ui

npm run dev
```

Das Frontend läuft standardmäßig auf: `http://localhost:5173`

**Wichtig**: Beide Server müssen gleichzeitig laufen!

### In separaten Terminal-Fenstern starten

#### Linux:

```bash
cd /path/to/Bachelorarbeit
source venv/bin/activate
cd api
uvicorn main:app --reload --host 127.0.0.1 --port 8000

cd /path/to/Bachelorarbeit/web-ui
npm run dev
```

#### Mac:

```bash
cd /path/to/Bachelorarbeit
source venv/bin/activate
cd api
uvicorn main:app --reload --host 127.0.0.1 --port 8000

cd /path/to/Bachelorarbeit/web-ui
npm run dev
```

#### Windows:

**PowerShell Terminal 1** (Backend):
```powershell
cd D:\Bachelorarbeit
.\venv\Scripts\Activate.ps1
cd api
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

**PowerShell Terminal 2** (Frontend):
```powershell
cd D:\Bachelorarbeit\web-ui
npm run dev
```

Oder verwende die integrierte Terminal-Funktion deiner IDE (z.B. VS Code mit mehreren Terminal-Panels).

## Modelle trainieren (Optional)

Falls die trainierten Modelle (`*.pkl` Dateien) noch nicht vorhanden sind:

### Hauptklassifikations-Modell:

```bash
source venv/bin/activate  # Linux/Mac
.\venv\Scripts\Activate.ps1  # Windows

cd api
python train_model.py
```

### Subtyp-Klassifikation (Ischämisch):

```bash
python train_subtypes_ISH.py
```

### Subtyp-Klassifikation (Hämorrhagisch):

```bash
python train_subtypes_hem.py
```

### PCA-Analyse:

```bash
python pca.py
```

**Hinweis**: Das Training kann je nach Datenmenge mehrere Minuten bis Stunden dauern.

## Projektstruktur

```
Bachelorarbeit/
├── api/                          # Backend (Python/FastAPI)
│   ├── main.py                   # FastAPI Server
│   ├── inference.py              # Model Inference
│   ├── train_model.py            # Hauptmodell-Training
│   ├── train_subtypes_*.py       # Subtyp-Modelle
│   ├── pca.py                    # PCA-Analyse
│   ├── make_plots_*.py           # Visualisierungen
│   ├── path_utils.py             # Pfad-Helper
│   └── *.pkl                     # Trainierte Modelle
├── web-ui/                       # Frontend (React/TypeScript)
│   ├── src/
│   │   ├── pages/                # React-Seiten
│   │   ├── components/           # React-Komponenten
│   │   └── main.tsx              # Entry Point
│   └── package.json
├── database/                     # Medizinische Bilddaten
│   ├── ischämisch/
│   └── Hämorrhagie/
├── requirements.txt              # Python Dependencies
└── README.md                     # Diese Datei
```

**Hinweis für Abgabe**: Die Verzeichnisse `venv/` und `node_modules/` müssen **nicht** mitgeliefert werden. Sie werden automatisch beim Setup erstellt (siehe Installation oben).

## Fehlerbehebung

### "ModuleNotFoundError" in Python:

```bash
# Stelle sicher, dass das Virtual Environment aktiviert ist
# Linux/Mac: source venv/bin/activate
# Windows: .\venv\Scripts\Activate.ps1

# Installiere Dependencies neu
pip install -r requirements.txt
```

### "npm: command not found":

Installiere Node.js von [nodejs.org](https://nodejs.org/) und starte das Terminal neu.

### Backend startet nicht / Port 8000 belegt:

```bash
# Anderen Port verwenden
uvicorn main:app --reload --host 127.0.0.1 --port 8001

# Dann Frontend entsprechend anpassen (web-ui/src/components/ImageUpload.tsx)
# URL ändern von http://127.0.0.1:8000 zu http://127.0.0.1:8001
```

### "Kein gültiges 'database'-Verzeichnis gefunden":

1. Prüfe, ob `database/` im Projekt-Root existiert
2. Oder setze `NEUROSCAN_DATA_PATH` Umgebungsvariable (siehe oben)
3. Die Pfade werden automatisch relativ zum Projekt-Root gesucht

### Frontend zeigt "Connection refused":

- Stelle sicher, dass der Backend-Server läuft (`http://127.0.0.1:8000`)
- Prüfe Firewall-Einstellungen
- Prüfe, ob CORS korrekt konfiguriert ist (sollte in `main.py` aktiviert sein)

### Python-Version prüfen:

```bash
python --version  # Sollte 3.9+ sein
# ODER
python3 --version
```

### Node.js-Version prüfen:

```bash
node --version  # Sollte 18.x+ sein
npm --version
```

## API-Endpunkte

- `GET /` - Server-Status
- `POST /diagnose` - Datei-Upload für Diagnose
- `GET /datasets` - Liste verfügbarer Datensätze
- `GET /files/{filename}` - Zugriff auf Datenbank-Dateien

## Lizenz

Dieses Projekt wurde für wissenschaftliche Zwecke entwickelt.

## Kontakt

Bei Fragen oder Problemen, bitte eine Issue erstellen oder den Betreuer kontaktieren.

