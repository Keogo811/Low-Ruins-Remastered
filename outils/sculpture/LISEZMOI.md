# Les monstres sculptés

Chaque monstre est modelé par un script : de vrais corps humains (ceux de Ruins Wrath), que l'on coupe, étire, creuse et recoud.

1. `gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC sdf.c -o sdf.so -lm`
2. `MODELES=<dossier modeles de Ruins Wrath> CHARGEUR=<chargeur.js> python3 encre.py` (de même `couseuse.py`, `sonneur.py`, `crieur.py`, `veilleur.py`, `vitrier.py`, `ronde.py`, `appat.py`)
3. Compresser les `.bin` obtenus (`gzip -9 -n`) en `modeles/<nom>.gz`. Pour le Cou cassé, `encre.py` donne aussi cinq dessins (`cou_0` à `cou_4`), à convertir en `.webp` sans perte.

`voir.py` en montre une image, sous plusieurs angles.

Le Cou cassé est dessiné à l'encre : le corps modelé sert de modèle, puis chaque trait (contours, hachures, plis, mèches) est tracé à la plume par le script.
