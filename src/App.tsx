import { useState } from 'react';
import { useStore } from './useStore';
import type { BucketId, View } from './types';
import Nav from './components/Nav';
import Home from './views/Home';
import BucketView from './views/BucketView';
import MoodView from './views/MoodView';
import LogView from './views/LogView';
import RoutinesView from './views/RoutinesView';

export default function App() {
  const [view, setView] = useState<View>('home');
  const [activeBucket, setActiveBucket] = useState<BucketId | null>(null);
  const store = useStore();
  const today = store.getToday();

  function navigate(v: View, bucketId?: BucketId) {
    setView(v);
    if (bucketId) setActiveBucket(bucketId);
  }

  return (
    <div>
      <Nav current={view} onNavigate={v => setView(v)} />
      {view === 'home' && (
        <Home state={store.state} toggleTask={store.toggleTask} toggleHabit={store.toggleHabit}
          resetWeekTasks={store.resetWeekTasks} onNavigate={navigate} today={today} />
      )}
      {view === 'bucket' && activeBucket && (
        <BucketView bucketId={activeBucket} state={store.state} toggleTask={store.toggleTask}
          addTask={store.addTask} deleteTask={store.deleteTask} clearDone={store.clearDone}
          onBack={() => setView('home')} />
      )}
      {view === 'mood' && (
        <MoodView state={store.state} logMood={store.logMood} onBack={() => setView('home')} today={today} />
      )}
      {view === 'log' && (
        <LogView state={store.state} onBack={() => setView('home')} />
      )}
      {view === 'routines' && (
        <RoutinesView state={store.state} onBack={() => setView('home')}
          saveTemplate={store.saveTemplate} deleteTemplate={store.deleteTemplate}
          toggleTemplate={store.toggleTemplate} activateEventTemplate={store.activateEventTemplate} />
      )}
    </div>
  );
}
