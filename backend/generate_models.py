import pandas as pd
import numpy as np
import joblib
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import accuracy_score

print("Generating traffic prediction models...")

# Generate dataset
np.random.seed(42)
N = 6000

hour = np.random.randint(0, 24, N)
day_of_week = np.random.randint(0, 7, N)
vehicle_count = np.random.randint(50, 1200, N)
weather = np.random.choice(['Clear', 'Cloudy', 'Rainy', 'Stormy', 'Foggy'], N,
                            p=[0.40, 0.25, 0.20, 0.08, 0.07])
road_type = np.random.choice(['Highway', 'Main Road', 'Inner Road', 'Lane'], N)
event_flag = np.random.choice([0, 1], N, p=[0.85, 0.15])
area = np.random.choice(
    ['City_Centre', 'Suburb', 'Highway_Zone', 'Market', 'Office_Zone', 'Industrial'], N)

def assign_label(h, day, v, w, ev):
    score = 0
    if 7 <= h <= 10 or 16 <= h <= 20: score += 2
    if v > 700: score += 2
    elif v > 400: score += 1
    if w in ['Rainy', 'Stormy', 'Foggy']: score += 1
    if ev == 1: score += 1
    if day < 5: score += 1
    if score >= 5: return 'High'
    elif score >= 3: return 'Medium'
    else: return 'Low'

congestion = [assign_label(hour[i], day_of_week[i], vehicle_count[i],
                            weather[i], event_flag[i]) for i in range(N)]

df = pd.DataFrame({
    'hour': hour, 'day_of_week': day_of_week,
    'vehicle_count': vehicle_count, 'weather': weather,
    'road_type': road_type, 'event_flag': event_flag,
    'area': area, 'congestion': congestion
})

print(f"Dataset created: {df.shape}")

# Preprocess
df.fillna(df.mode().iloc[0], inplace=True)
Q1, Q3 = df['vehicle_count'].quantile([0.25, 0.75])
IQR = Q3 - Q1
df = df[(df['vehicle_count'] >= Q1 - 1.5*IQR) & (df['vehicle_count'] <= Q3 + 1.5*IQR)]

df['is_peak_hour'] = df['hour'].apply(lambda h: 1 if (7 <= h <= 10 or 16 <= h <= 20) else 0)
df['is_weekend'] = df['day_of_week'].apply(lambda d: 1 if d >= 5 else 0)

le_weather = LabelEncoder()
le_road = LabelEncoder()
le_area = LabelEncoder()
le_target = LabelEncoder()

df['weather_enc'] = le_weather.fit_transform(df['weather'])
df['road_enc'] = le_road.fit_transform(df['road_type'])
df['area_enc'] = le_area.fit_transform(df['area'])
df['congestion_enc'] = le_target.fit_transform(df['congestion'])

FEATURES = ['hour', 'day_of_week', 'vehicle_count', 'weather_enc',
            'road_enc', 'event_flag', 'area_enc', 'is_peak_hour', 'is_weekend']

X = df[FEATURES].values
y = df['congestion_enc'].values

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

X_train, X_test, y_train, y_test = train_test_split(
    X_scaled, y, test_size=0.20, random_state=42, stratify=y)

# Train models
models = {
    'Logistic Regression': LogisticRegression(max_iter=500, random_state=42),
    'Random Forest': RandomForestClassifier(n_estimators=150, max_depth=15,
                                            random_state=42, n_jobs=-1),
    'Gradient Boosting': GradientBoostingClassifier(n_estimators=150,
                                                     learning_rate=0.1,
                                                     random_state=42)
}

best_model = None
best_score = 0
best_name = ''

print("Training models...")
for name, model in models.items():
    model.fit(X_train, y_train)
    test_acc = accuracy_score(y_test, model.predict(X_test))
    print(f"{name}: {test_acc*100:.2f}%")
    if test_acc > best_score:
        best_score = test_acc
        best_model = model
        best_name = name

print(f"\nBest model: {best_name} ({best_score*100:.2f}%)")

# Save models
print("\nSaving model files...")
joblib.dump(best_model, 'models/model.pkl')
joblib.dump(scaler, 'models/scaler.pkl')
joblib.dump(le_weather, 'models/le_weather.pkl')
joblib.dump(le_road, 'models/le_road.pkl')
joblib.dump(le_area, 'models/le_area.pkl')
joblib.dump(le_target, 'models/le_target.pkl')

# Save dataset
df.to_csv('data/traffic_dataset.csv', index=False)

print("All model files saved successfully!")
print("Files saved:")
print("  - models/model.pkl")
print("  - models/scaler.pkl")
print("  - models/le_weather.pkl")
print("  - models/le_road.pkl")
print("  - models/le_area.pkl")
print("  - models/le_target.pkl")
print("  - data/traffic_dataset.csv")
