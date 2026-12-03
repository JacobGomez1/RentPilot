
import { useEffect, useState, type FormEvent } from 'react';
import './App.css';

type Page =
  | 'Dashboard'
  | 'Properties'
  | 'Tenants'
  | 'Rent Payments'
  | 'Maintenance';

type Property = {
  id: number;
  name: string;
  location: string;
  units: number;
  occupied: number;
  rent: number;
};

function App() {
  const [activePage, setActivePage] = useState<Page>('Dashboard');
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Retrieve properties from the FastAPI backend.
  useEffect(() => {
    async function fetchProperties() {
      try {
        const response = await fetch('http://localhost:8000/properties');

        if (!response.ok) {
          throw new Error('Failed to retrieve properties.');
        }

        const data: Property[] = await response.json();
        setProperties(data);
      } catch (error) {
        setError('Unable to connect to the RentPilot backend.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    fetchProperties();
  }, []);

  // Calculate dashboard statistics.
  const totalUnits = properties.reduce(
    (total, property) => total + property.units,
    0
  );

  const occupiedUnits = properties.reduce(
    (total, property) => total + property.occupied,
    0
  );

  const monthlyRevenue = properties.reduce(
    (total, property) => total + property.rent,
    0
  );

  const navigation: Page[] = [
    'Dashboard',
    'Properties',
    'Tenants',
    'Rent Payments',
    'Maintenance',
  ];

  // Send a new property to the FastAPI backend.
  async function addProperty(property: Property): Promise<void> {
    const response = await fetch('http://localhost:8000/properties', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: property.name,
        location: property.location,
        units: property.units,
        occupied: property.occupied,
        rent: property.rent,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);

      throw new Error(
        errorData?.detail ?? 'Failed to create property.'
      );
    }

    const savedProperty: Property = await response.json();

    setProperties((currentProperties) => [
      ...currentProperties,
      savedProperty,
    ]);
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>RentPilot</h2>

        <nav>
          {navigation.map((page) => (
            <button
              key={page}
              className={activePage === page ? 'active' : ''}
              onClick={() => setActivePage(page)}
            >
              {page}
            </button>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header>
          <h1>{activePage}</h1>
          <p>Welcome to your property management workspace.</p>
        </header>

        {loading && (
          <p>Loading properties from RentPilot API...</p>
        )}

        {error && (
          <p style={{ color: 'red' }}>{error}</p>
        )}

        {!loading && !error && activePage === 'Dashboard' && (
          <>
            <section className="stats">
              <div className="stat-card">
                <h3>Total Properties</h3>
                <h2>{properties.length}</h2>
                <p>Properties managed</p>
              </div>

              <div className="stat-card">
                <h3>Occupied Units</h3>
                <h2>
                  {occupiedUnits} / {totalUnits}
                </h2>
                <p>Currently occupied</p>
              </div>

              <div className="stat-card">
                <h3>Monthly Revenue</h3>
                <h2>${monthlyRevenue.toLocaleString()}</h2>
                <p>Expected rental income</p>
              </div>

              <div className="stat-card">
                <h3>Open Maintenance</h3>
                <h2>4</h2>
                <p>Sample requests</p>
              </div>
            </section>

            <PropertyList properties={properties} />
          </>
        )}

        {!loading && !error && activePage === 'Properties' && (
          <>
            <PropertyForm onAddProperty={addProperty} />
            <PropertyList properties={properties} />
          </>
        )}

        {activePage === 'Tenants' && (
          <section className="properties">
            <h2>Tenant Management</h2>
            <p>Tenant management is coming next.</p>
          </section>
        )}

        {activePage === 'Rent Payments' && (
          <section className="properties">
            <h2>Rent Tracking</h2>
            <p>Payment tracking is coming next.</p>
          </section>
        )}

        {activePage === 'Maintenance' && (
          <section className="properties">
            <h2>Maintenance Requests</h2>
            <p>Maintenance management is coming next.</p>
          </section>
        )}
      </main>
    </div>
  );
}

// Form for creating a new property.
function PropertyForm({
  onAddProperty,
}: {
  onAddProperty: (property: Property) => Promise<void>;
}) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [units, setUnits] = useState('');
  const [occupied, setOccupied] = useState('');
  const [rent, setRent] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const unitCount = Number(units);
    const occupiedCount = Number(occupied);
    const monthlyRent = Number(rent);

    if (
      !name.trim() ||
      !location.trim() ||
      !Number.isInteger(unitCount) ||
      !Number.isInteger(occupiedCount) ||
      unitCount <= 0 ||
      occupiedCount < 0 ||
      occupiedCount > unitCount ||
      !Number.isFinite(monthlyRent) ||
      monthlyRent <= 0
    ) {
      alert('Please enter valid property information.');
      return;
    }

    const newProperty: Property = {
      id: 0,
      name: name.trim(),
      location: location.trim(),
      units: unitCount,
      occupied: occupiedCount,
      rent: monthlyRent,
    };

    try {
      await onAddProperty(newProperty);

      // Clear the form only after the backend saves the property.
      setName('');
      setLocation('');
      setUnits('');
      setOccupied('');
      setRent('');
    } catch (error) {
      console.error(error);
      alert(
        error instanceof Error
          ? error.message
          : 'Property could not be saved.'
      );
    }
  }

  return (
    <section className="properties">
      <h2>Add a New Property</h2>

      <form className="property-form" onSubmit={handleSubmit}>
        <label>
          Property Name
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Example: Riverside Apartments"
            required
          />
        </label>

        <label>
          Location
          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="City, State"
            required
          />
        </label>

        <label>
          Total Units
          <input
            type="number"
            min="1"
            step="1"
            value={units}
            onChange={(event) => setUnits(event.target.value)}
            required
          />
        </label>

        <label>
          Occupied Units
          <input
            type="number"
            min="0"
            step="1"
            value={occupied}
            onChange={(event) => setOccupied(event.target.value)}
            required
          />
        </label>

        <label>
          Monthly Rental Income ($)
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={rent}
            onChange={(event) => setRent(event.target.value)}
            required
          />
        </label>

        <button type="submit" className="add-button">
          Add Property
        </button>
      </form>
    </section>
  );
}

// Displays all properties.
function PropertyList({
  properties,
}: {
  properties: Property[];
}) {
  return (
    <section className="properties">
      <h2>Property Listings</h2>

      {properties.map((property) => (
        <div className="property-card" key={property.id}>
          <h3>{property.name}</h3>
          <p>{property.location}</p>

          <p>
            {property.occupied} of {property.units} units occupied
          </p>

          <p>
            Monthly rent: ${property.rent.toLocaleString()}
          </p>
        </div>
      ))}

      {properties.length === 0 && (
        <p>No properties have been added yet.</p>
      )}
    </section>
  );
}

export default App;
