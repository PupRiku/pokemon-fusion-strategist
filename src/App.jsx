import React, { useState, useMemo, useEffect } from 'react';
import { allPokemon } from './pokedex.js';

// --- Helper Components ---

const Icon = ({ path, className = 'w-6 h-6' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d={path} />
  </svg>
);

const PokeballIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="w-5 h-5"
    viewBox="0 0 384 512"
  >
    <path
      fill="currentColor"
      d="M384 256c0 106-86 192-192 192S0 362 0 256S86 64 192 64s192 86 192 192zM256 256a64 64 0 1 0 -128 0 64 64 0 1 0 128 0zM192 0C86 0 0 86 0 192v16c0 13.3 10.7 24 24 24H360c13.3 0 24-10.7 24-24v-16C384 86 298 0 192 0zM24 280H360c13.3 0 24 10.7 24 24v16c0 106-86 192-192 192S0 422 0 316v-16c0-13.3 10.7-24 24-24z"
    />
  </svg>
);

// --- Type Chart Database ---
const typeChart = {
  Normal: { weaknesses: ['Fighting'], resistances: [], immunities: ['Ghost'] },
  Fire: {
    weaknesses: ['Water', 'Ground', 'Rock'],
    resistances: ['Fire', 'Grass', 'Ice', 'Bug', 'Steel', 'Fairy'],
    immunities: [],
  },
  Water: {
    weaknesses: ['Electric', 'Grass'],
    resistances: ['Fire', 'Water', 'Ice', 'Steel'],
    immunities: [],
  },
  Electric: {
    weaknesses: ['Ground'],
    resistances: ['Electric', 'Flying', 'Steel'],
    immunities: [],
  },
  Grass: {
    weaknesses: ['Fire', 'Ice', 'Poison', 'Flying', 'Bug'],
    resistances: ['Water', 'Electric', 'Grass', 'Ground'],
    immunities: [],
  },
  Ice: {
    weaknesses: ['Fire', 'Fighting', 'Rock', 'Steel'],
    resistances: ['Ice'],
    immunities: [],
  },
  Fighting: {
    weaknesses: ['Flying', 'Psychic', 'Fairy'],
    resistances: ['Bug', 'Rock', 'Dark'],
    immunities: [],
  },
  Poison: {
    weaknesses: ['Ground', 'Psychic'],
    resistances: ['Grass', 'Fighting', 'Poison', 'Bug', 'Fairy'],
    immunities: [],
  },
  Ground: {
    weaknesses: ['Water', 'Grass', 'Ice'],
    resistances: ['Poison', 'Rock'],
    immunities: ['Electric'],
  },
  Flying: {
    weaknesses: ['Electric', 'Ice', 'Rock'],
    resistances: ['Grass', 'Fighting', 'Bug'],
    immunities: ['Ground'],
  },
  Psychic: {
    weaknesses: ['Bug', 'Ghost', 'Dark'],
    resistances: ['Fighting', 'Psychic'],
    immunities: [],
  },
  Bug: {
    weaknesses: ['Fire', 'Flying', 'Rock'],
    resistances: ['Grass', 'Fighting', 'Ground'],
    immunities: [],
  },
  Rock: {
    weaknesses: ['Water', 'Grass', 'Fighting', 'Ground', 'Steel'],
    resistances: ['Normal', 'Fire', 'Poison', 'Flying'],
    immunities: [],
  },
  Ghost: {
    weaknesses: ['Ghost', 'Dark'],
    resistances: ['Poison', 'Bug'],
    immunities: ['Normal', 'Fighting'],
  },
  Dragon: {
    weaknesses: ['Ice', 'Dragon', 'Fairy'],
    resistances: ['Fire', 'Water', 'Electric', 'Grass'],
    immunities: [],
  },
  Dark: {
    weaknesses: ['Fighting', 'Bug', 'Fairy'],
    resistances: ['Ghost', 'Dark'],
    immunities: ['Psychic'],
  },
  Steel: {
    weaknesses: ['Fire', 'Fighting', 'Ground'],
    resistances: [
      'Normal',
      'Grass',
      'Ice',
      'Flying',
      'Psychic',
      'Bug',
      'Rock',
      'Dragon',
      'Steel',
      'Fairy',
    ],
    immunities: ['Poison'],
  },
  Fairy: {
    weaknesses: ['Poison', 'Steel'],
    resistances: ['Fighting', 'Bug', 'Dark'],
    immunities: ['Dragon'],
  },
};

const initialRoster = [];

// --- Helper Functions ---
const getTypeColor = (type) => {
  const colors = {
    Grass: 'bg-green-500',
    Poison: 'bg-purple-600',
    Fire: 'bg-red-500',
    Water: 'bg-blue-500',
    Electric: 'bg-yellow-400 text-gray-900',
    Normal: 'bg-gray-400 text-gray-900',
    Bug: 'bg-lime-500',
    Fighting: 'bg-orange-700',
    Flying: 'bg-sky-400',
    Rock: 'bg-yellow-700',
    Ground: 'bg-amber-600',
    Ghost: 'bg-indigo-800',
    Steel: 'bg-slate-500',
    Ice: 'bg-cyan-300 text-gray-900',
    Dragon: 'bg-indigo-700',
    Dark: 'bg-stone-800',
    Fairy: 'bg-pink-400',
    Psychic: 'bg-pink-600',
  };
  return colors[type] || 'bg-gray-600';
};

const calculateFusion = (head, body) => {
  // Calculate fused stats
  const fusedStats = {
    hp: Math.floor((body.stats.hp * 2) / 3 + head.stats.hp / 3),
    attack: Math.floor((body.stats.attack * 2) / 3 + head.stats.attack / 3),
    defense: Math.floor((body.stats.defense * 2) / 3 + head.stats.defense / 3),
    sp_atk: Math.floor((head.stats.sp_atk * 2) / 3 + body.stats.sp_atk / 3),
    sp_def: Math.floor((head.stats.sp_def * 2) / 3 + body.stats.sp_def / 3),
    speed: Math.floor((head.stats.speed * 2) / 3 + body.stats.speed / 3),
  };

  // Calculate fused types
  const type1 = head.types[0];
  let type2 = body.types[0];
  if (type1 === type2) {
    type2 = body.types[1] || null;
  }
  const fusedTypes = [type1, type2].filter(Boolean); // Remove null if single-typed

  const bst = Object.values(fusedStats).reduce((a, b) => a + b, 0);

  return {
    id: `${head.dex}.${body.dex}`,
    head,
    body,
    dex: `${head.dex}.${body.dex}`,
    types: fusedTypes,
    stats: fusedStats,
    bst: bst,
  };
};

// --- Main Application Components ---

const App = () => {
  const [activeTab, setActiveTab] = useState('roster');
  const [roster, setRoster] = useState(() => {
    try {
      const savedRoster = localStorage.getItem('pokemonRoster');
      if (savedRoster) {
        const parsedRoster = JSON.parse(savedRoster);
        // We need to re-map the pokemon objects from the full allPokemon list
        // to ensure we have the full object with functions, etc.
        return parsedRoster.map((entry) => ({
          ...entry,
          pokemon: allPokemon.find((p) => p.id === entry.pokemon.id),
        }));
      }
    } catch (error) {
      console.error('Could not parse roster from localStorage', error);
    }
    return initialRoster;
  });

  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('pokemonRoster', JSON.stringify(roster));
    } catch (error) {
      console.error('Could not save roster to localStorage', error);
    }
  }, [roster]);

  const addPokemonToRoster = (pokemon) => {
    const newRosterEntry = {
      rosterId:
        roster.length > 0 ? Math.max(...roster.map((p) => p.rosterId)) + 1 : 1,
      pokemon: pokemon,
      status: 'In PC',
    };
    setRoster([...roster, newRosterEntry]);
    setIsModalOpen(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'roster':
        return (
          <PureRoster
            roster={roster}
            setRoster={setRoster}
            onAddPokemon={() => setIsModalOpen(true)}
          />
        );
      case 'fusions':
        return <FusionPossibilities roster={roster} />;
      case 'generator':
        return <TeamGenerator roster={roster} />;
      default:
        return (
          <PureRoster
            roster={roster}
            setRoster={setRoster}
            onAddPokemon={() => setIsModalOpen(true)}
          />
        );
    }
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen font-sans flex">
      <nav className="w-64 bg-gray-950 p-4 flex flex-col border-r border-gray-800">
        <div className="flex items-center mb-8">
          <PokeballIcon />
          <h1 className="text-xl font-bold ml-2">Fusion Strategist</h1>
        </div>
        <ul>
          <TabItem
            id="roster"
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            label="Pure Roster"
          />
          <TabItem
            id="fusions"
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            label="Fusion Possibilities"
          />
          <TabItem
            id="generator"
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            label="Team Generator"
          />
        </ul>
      </nav>

      <main className="flex-1 p-8 overflow-auto">{renderContent()}</main>

      {isModalOpen && (
        <AddPokemonModal
          allPokemon={allPokemon}
          onAdd={addPokemonToRoster}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
};

const TabItem = ({ id, activeTab, setActiveTab, label }) => (
  <li className="mb-2">
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full text-left px-4 py-2 rounded-lg transition-colors duration-200 ${
        activeTab === id ? 'bg-indigo-600 text-white' : 'hover:bg-gray-800'
      }`}
    >
      {label}
    </button>
  </li>
);

// --- Tab Content Components ---

const PureRoster = ({ roster, setRoster, onAddPokemon }) => {
  const updateStatus = (rosterId, newStatus) => {
    setRoster(
      roster.map((p) =>
        p.rosterId === rosterId ? { ...p, status: newStatus } : p
      )
    );
  };

  const removePokemon = (rosterId) => {
    setRoster(roster.filter((p) => p.rosterId !== rosterId));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold">Pure Roster</h2>
        <button
          onClick={onAddPokemon}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg flex items-center transition-colors duration-200"
        >
          <Icon path="M12 4.5v15m7.5-7.5h-15" className="w-5 h-5 mr-2" />
          Add Pokémon
        </button>
      </div>
      <div className="bg-gray-950 rounded-lg shadow-lg overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-800">
            <tr>
              {[
                'ID',
                'Dex #',
                'Name',
                'Type(s)',
                'HP',
                'Atk',
                'Def',
                'SpA',
                'SpD',
                'Spe',
                'Status',
                'Actions',
              ].map((h) => (
                <th key={h} className="p-4 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {roster.map(({ rosterId, pokemon, status }) => (
              <tr
                key={rosterId}
                className="border-b border-gray-800 hover:bg-gray-900"
              >
                <td className="p-4">{rosterId}</td>
                <td className="p-4">{pokemon.dex}</td>
                <td className="p-4 font-semibold">{pokemon.name}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    {pokemon.types.map((type) => (
                      <span
                        key={type}
                        className={`px-2 py-1 text-xs font-bold rounded-full ${getTypeColor(
                          type
                        )}`}
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-4">{pokemon.stats.hp}</td>
                <td className="p-4">{pokemon.stats.attack}</td>
                <td className="p-4">{pokemon.stats.defense}</td>
                <td className="p-4">{pokemon.stats.sp_atk}</td>
                <td className="p-4">{pokemon.stats.sp_def}</td>
                <td className="p-4">{pokemon.stats.speed}</td>
                <td className="p-4">
                  <select
                    value={status}
                    onChange={(e) => updateStatus(rosterId, e.target.value)}
                    className="bg-gray-700 border border-gray-600 rounded px-2 py-1"
                  >
                    <option>On Team</option>
                    <option>In PC</option>
                    <option>Fainted</option>
                  </select>
                </td>
                <td className="p-4">
                  <button
                    onClick={() => removePokemon(rosterId)}
                    className="text-red-500 hover:text-red-400"
                  >
                    <Icon path="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const FusionPossibilities = ({ roster }) => {
  const fusions = useMemo(() => {
    const results = [];
    for (let i = 0; i < roster.length; i++) {
      for (let j = 0; j < roster.length; j++) {
        if (i === j) continue;
        results.push(calculateFusion(roster[i].pokemon, roster[j].pokemon));
      }
    }
    return results;
  }, [roster]);

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">Fusion Possibilities</h2>
      <div className="bg-gray-950 rounded-lg shadow-lg overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-800">
            <tr>
              {[
                'Dex #',
                'Head',
                'Body',
                'Type(s)',
                'BST',
                'HP',
                'Atk',
                'Def',
                'SpA',
                'SpD',
                'Spe',
              ].map((h) => (
                <th key={h} className="p-4 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {fusions.map((fusion) => (
              <tr
                key={fusion.id}
                className="border-b border-gray-800 hover:bg-gray-900"
              >
                <td className="p-4">{fusion.dex}</td>
                <td className="p-4 font-semibold">{fusion.head.name}</td>
                <td className="p-4 font-semibold">{fusion.body.name}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    {fusion.types.map((type) => (
                      <span
                        key={type}
                        className={`px-2 py-1 text-xs font-bold rounded-full ${getTypeColor(
                          type
                        )}`}
                      >
                        {type}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-4 font-bold">{fusion.bst}</td>
                <td className="p-4">{fusion.stats.hp}</td>
                <td className="p-4">{fusion.stats.attack}</td>
                <td className="p-4">{fusion.stats.defense}</td>
                <td className="p-4">{fusion.stats.sp_atk}</td>
                <td className="p-4">{fusion.stats.sp_def}</td>
                <td className="p-4">{fusion.stats.speed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const TeamGenerator = ({ roster }) => {
  const [team, setTeam] = useState([]);
  const [strategy, setStrategy] = useState('bst'); // bst, speed, attack, type
  const [selectedType, setSelectedType] = useState('Fire');

  const pokemonTypes = useMemo(() => {
    const types = new Set();
    allPokemon.forEach((p) => p.types.forEach((t) => types.add(t)));
    return Array.from(types).sort();
  }, []);

  const handleGenerateTeam = () => {
    // 1. Generate all possible fusions from the roster
    let allFusions = [];
    for (let i = 0; i < roster.length; i++) {
      for (let j = 0; j < roster.length; j++) {
        if (i === j) continue; // Can't fuse with self
        const headRosterEntry = roster[i];
        const bodyRosterEntry = roster[j];
        const fusion = calculateFusion(
          headRosterEntry.pokemon,
          bodyRosterEntry.pokemon
        );
        allFusions.push({
          ...fusion,
          headRosterId: headRosterEntry.rosterId,
          bodyRosterId: bodyRosterEntry.rosterId,
        });
      }
    }

    // 2. Filter fusions if the strategy is 'type'
    if (strategy === 'type') {
      allFusions = allFusions.filter((fusion) =>
        fusion.types.includes(selectedType)
      );
    }

    // 3. Sort fusions based on the selected strategy
    switch (strategy) {
      case 'speed':
        allFusions.sort((a, b) => b.stats.speed - a.stats.speed);
        break;
      case 'attack':
        allFusions.sort((a, b) => b.stats.attack - a.stats.attack);
        break;
      case 'bst':
      case 'type': // Also sort by BST for the type strategy
      default:
        allFusions.sort((a, b) => b.bst - a.bst);
        break;
    }

    // 4. Greedily select the best team
    const newTeam = [];
    const usedRosterIds = new Set();
    for (const fusion of allFusions) {
      if (newTeam.length >= 6) break; // Stop when team is full

      // Check if either base Pokémon is already used
      if (
        !usedRosterIds.has(fusion.headRosterId) &&
        !usedRosterIds.has(fusion.bodyRosterId)
      ) {
        newTeam.push(fusion);
        usedRosterIds.add(fusion.headRosterId);
        usedRosterIds.add(fusion.bodyRosterId);
      }
    }
    setTeam(newTeam);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-4 justify-between items-center mb-6">
        <h2 className="text-3xl font-bold w-full sm:w-auto">Team Generator</h2>
        <div className="flex flex-wrap gap-4">
          <select
            value={strategy}
            onChange={(e) => setStrategy(e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded px-3 py-2"
          >
            <option value="bst">Max BST</option>
            <option value="speed">Max Speed</option>
            <option value="attack">Max Attack</option>
            <option value="type">Specific Type</option>
          </select>

          {strategy === 'type' && (
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-gray-700 border border-gray-600 rounded px-3 py-2"
            >
              {pokemonTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          )}

          <button
            onClick={handleGenerateTeam}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded-lg flex items-center transition-colors duration-200"
          >
            <Icon
              path="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.898 20.562L16.25 22.5l-.648-1.938a3.375 3.375 0 00-2.672-2.672L11.063 17.25l1.938-.648a3.375 3.375 0 002.672-2.672L16.25 12l.648 1.938a3.375 3.375 0 002.672 2.672l1.938.648-1.938.648a3.375 3.375 0 00-2.672 2.672z"
              className="w-5 h-5 mr-2"
            />
            Generate Team
          </button>
        </div>
      </div>
      {team.length > 0 ? (
        <div className="bg-gray-950 rounded-lg shadow-lg overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-800">
              <tr>
                {[
                  'Dex #',
                  'Head',
                  'Body',
                  'Type(s)',
                  'BST',
                  'HP',
                  'Atk',
                  'Def',
                  'SpA',
                  'SpD',
                  'Spe',
                ].map((h) => (
                  <th key={h} className="p-4 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {team.map((fusion) => (
                <tr
                  key={fusion.id}
                  className="border-b border-gray-800 hover:bg-gray-900"
                >
                  <td className="p-4">{fusion.dex}</td>
                  <td className="p-4 font-semibold">{fusion.head.name}</td>
                  <td className="p-4 font-semibold">{fusion.body.name}</td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      {fusion.types.map((type) => (
                        <span
                          key={type}
                          className={`px-2 py-1 text-xs font-bold rounded-full ${getTypeColor(
                            type
                          )}`}
                        >
                          {type}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4 font-bold">{fusion.bst}</td>
                  <td className="p-4">{fusion.stats.hp}</td>
                  <td className="p-4">{fusion.stats.attack}</td>
                  <td className="p-4">{fusion.stats.defense}</td>
                  <td className="p-4">{fusion.stats.sp_atk}</td>
                  <td className="p-4">{fusion.stats.sp_def}</td>
                  <td className="p-4">{fusion.stats.speed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-gray-950 p-8 rounded-lg text-center">
          <p className="text-gray-400">
            Select a strategy and click the button to generate your team!
          </p>
        </div>
      )}
    </div>
  );
};

const AddPokemonModal = ({ allPokemon, onAdd, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredPokemon = allPokemon.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-950 rounded-lg shadow-xl w-full max-w-md max-h-[80vh] flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <h3 className="text-xl font-bold">Add Pokémon to Roster</h3>
          <input
            type="text"
            placeholder="Search for a Pokémon..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-md px-3 py-2 mt-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="p-4 overflow-y-auto">
          <ul>
            {filteredPokemon.map((pokemon) => (
              <li
                key={pokemon.id}
                className="flex items-center justify-between p-2 rounded-md hover:bg-gray-800"
              >
                <span>
                  {pokemon.name}{' '}
                  <span className="text-gray-500">#{pokemon.dex}</span>
                </span>
                <button
                  onClick={() => onAdd(pokemon)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-3 rounded-md text-sm"
                >
                  Add
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="p-4 border-t border-gray-800 text-right">
          <button
            onClick={onClose}
            className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;
