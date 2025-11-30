# @author Malaz al Mahdi

from pathlib import Path
import os

BASE_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = BASE_DIR.parent

def find_path(*relative_paths):
    """
    Sucht einen Pfad relativ zum Projekt-Root.
    Probiert verschiedene relative Pfade aus.
    """
    candidates = [PROJECT_ROOT]
    
    # optional: umgebungsvariable für zusätzliche pfade
    env_path = os.getenv("NEUROSCAN_DATA_PATH")
    if env_path and Path(env_path).exists():
        candidates.append(Path(env_path))
    
    for base in candidates:
        if not base.exists():
            continue
        for rel_path in relative_paths:
            full_path = base / rel_path
            if full_path.exists():
                return full_path
    
    return None

def find_database():
    """Sucht das database-Verzeichnis"""
    candidates = [
        PROJECT_ROOT / "database",
    ]
    
    env_path = os.getenv("NEUROSCAN_DATA_PATH")
    if env_path:
        candidates.append(Path(env_path) / "database")
        candidates.append(Path(env_path))
    
    for candidate in candidates:
        if candidate.exists():
            return candidate
    return None

