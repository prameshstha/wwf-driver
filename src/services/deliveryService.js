import { mockRuns } from '../data/mockData.js';

class DeliveryService {
  constructor() {
    this.runs = [...mockRuns];
    this.activeRun = null;
    this.activeDelivery = null;
    this.listeners = [];
  }

  // Event system for state updates
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify(event, data) {
    this.listeners.forEach(listener => listener(event, data));
  }

  // Get all runs
  getRuns() {
    return this.runs;
  }

  // Get today's run
  getTodaysRun() {
    const today = new Date().toISOString().split('T')[0];
    return this.runs.find(run => run.date === today);
  }

  // Get run by ID
  getRun(runId) {
    return this.runs.find(run => run.id === runId);
  }

  // Get delivery by ID
  getDelivery(deliveryId) {
    for (const run of this.runs) {
      const delivery = run.deliveries.find(d => d.id === deliveryId);
      if (delivery) return delivery;
    }
    return null;
  }

  // Start a run
  async startRun(runId, location) {
    const run = this.getRun(runId);
    if (!run) throw new Error('Run not found');
    if (run.status !== 'active') throw new Error('Run is not active');

    run.startTime = new Date().toISOString();
    run.startLocation = location;
    this.activeRun = run;
    
    this.notify('run_started', { run, location });
    return run;
  }

  // Complete a run
  async completeRun(runId, location) {
    const run = this.getRun(runId);
    if (!run) throw new Error('Run not found');
    if (!run.startTime) throw new Error('Run not started');
    if (run.completedDeliveries !== run.totalDeliveries) {
      throw new Error('Not all deliveries completed');
    }

    run.status = 'completed';
    run.endTime = new Date().toISOString();
    run.endLocation = location;
    this.activeRun = null;
    
    this.notify('run_completed', { run, location });
    return run;
  }

  // Start a delivery
  async startDelivery(deliveryId, location) {
    const delivery = this.getDelivery(deliveryId);
    if (!delivery) throw new Error('Delivery not found');
    if (delivery.status !== 'pending') throw new Error('Delivery already started');
    if (this.activeDelivery) throw new Error('Another delivery is in progress');

    // Check if this is the next delivery in sequence
    const run = this.runs.find(r => r.deliveries.some(d => d.id === deliveryId));
    const deliveryIndex = run.deliveries.findIndex(d => d.id === deliveryId);
    const hasUncompletedBefore = run.deliveries.slice(0, deliveryIndex)
      .some(d => d.status !== 'completed');
    
    if (hasUncompletedBefore) {
      throw new Error('Must complete deliveries in order');
    }

    delivery.status = 'in-progress';
    delivery.startTime = new Date().toISOString();
    delivery.startLocation = location;
    this.activeDelivery = delivery;
    
    this.notify('delivery_started', { delivery, location });
    return delivery;
  }

  // Complete a delivery
  async completeDelivery(deliveryId, location, signature = null, photos = []) {
    const delivery = this.getDelivery(deliveryId);
    if (!delivery) throw new Error('Delivery not found');
    if (delivery.status !== 'in-progress') throw new Error('Delivery not started');
    if (this.activeDelivery?.id !== deliveryId) throw new Error('This delivery is not active');

    delivery.status = 'completed';
    delivery.completedTime = new Date().toISOString();
    delivery.completedLocation = location;
    delivery.signature = signature;
    delivery.photos = photos;
    this.activeDelivery = null;

    // Update run completed count
    const run = this.runs.find(r => r.deliveries.some(d => d.id === deliveryId));
    if (run) {
      run.completedDeliveries = run.deliveries.filter(d => d.status === 'completed').length;
    }
    
    this.notify('delivery_completed', { delivery, location, run });
    return delivery;
  }

  // Get active delivery
  getActiveDelivery() {
    return this.activeDelivery;
  }

  // Get active run
  getActiveRun() {
    return this.activeRun;
  }

  // Get next delivery in sequence
  getNextDelivery(runId) {
    const run = this.getRun(runId);
    if (!run) return null;
    
    return run.deliveries.find(d => d.status === 'pending');
  }

  // Check if can start delivery
  canStartDelivery(deliveryId) {
    const delivery = this.getDelivery(deliveryId);
    if (!delivery || delivery.status !== 'pending') return false;
    if (this.activeDelivery) return false;

    const run = this.runs.find(r => r.deliveries.some(d => d.id === deliveryId));
    const deliveryIndex = run.deliveries.findIndex(d => d.id === deliveryId);
    const hasUncompletedBefore = run.deliveries.slice(0, deliveryIndex)
      .some(d => d.status !== 'completed');
    
    return !hasUncompletedBefore;
  }

  // Check if can complete run
  canCompleteRun(runId) {
    const run = this.getRun(runId);
    if (!run || !run.startTime) return false;
    
    return run.completedDeliveries === run.totalDeliveries;
  }
}

export const deliveryService = new DeliveryService();