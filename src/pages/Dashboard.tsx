import { useState, useEffect } from 'react';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import { APP_IDS } from '@/types/app';
import type { StaubsaugerProdukte, Vorbestellungen, SchnelleVorbestellung } from '@/types/app';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  ShoppingCart,
  Package,
  TrendingUp,
  Euro,
  Users,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  Moon,
  Sun
} from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

export default function Dashboard() {
  // Simple alert function statt Toast
  const showAlert = (title: string, message: string, type: 'success' | 'error' = 'success') => {
    alert(`${type === 'error' ? '❌' : '✅'} ${title}\n\n${message}`);
  };

  // State für Daten
  const [produkte, setProdukte] = useState<StaubsaugerProdukte[]>([]);
  const [vorbestellungen, setVorbestellungen] = useState<Vorbestellungen[]>([]);
  const [schnelleVorbestellungen, setSchnelleVorbestellungen] = useState<SchnelleVorbestellung[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dark Mode State
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  // State für Schnellbestellung Dialog
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    ausgewaehltes_produkt: '',
    anzahl: 1,
    kunde_vorname: '',
    kunde_nachname: '',
    kunde_email: '',
    kunde_telefon: '',
    notizen: ''
  });

  // Daten laden
  useEffect(() => {
    loadData();
  }, []);

  // Dark Mode Effect
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  async function loadData() {
    try {
      setLoading(true);
      setError(null);

      const [produkteData, vorbestellungenData, schnelleData] = await Promise.all([
        LivingAppsService.getStaubsaugerProdukte(),
        LivingAppsService.getVorbestellungen(),
        LivingAppsService.getSchnelleVorbestellung()
      ]);

      setProdukte(produkteData);
      setVorbestellungen(vorbestellungenData);
      setSchnelleVorbestellungen(schnelleData);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Laden der Daten';
      setError(message);
      showAlert('Fehler beim Laden', message, 'error');
    } finally {
      setLoading(false);
    }
  }

  // KPIs berechnen
  const gesamtVorbestellungen = vorbestellungen.length + schnelleVorbestellungen.length;

  const gesamtMenge = [
    ...vorbestellungen.map(v => v.fields.menge || 0),
    ...schnelleVorbestellungen.map(s => s.fields.anzahl || 0)
  ].reduce((sum, val) => sum + val, 0);

  // Berechne geschätzten Umsatz (wenn Produkte Preise haben)
  const geschaetzterUmsatz = (() => {
    let umsatz = 0;

    // Vorbestellungen
    vorbestellungen.forEach(v => {
      const produktId = extractRecordId(v.fields.produkt);
      if (produktId) {
        const produkt = produkte.find(p => p.record_id === produktId);
        if (produkt?.fields.preis) {
          umsatz += (produkt.fields.preis * (v.fields.menge || 0));
        }
      }
    });

    // Schnelle Vorbestellungen
    schnelleVorbestellungen.forEach(s => {
      const produktId = extractRecordId(s.fields.ausgewaehltes_produkt);
      if (produktId) {
        const produkt = produkte.find(p => p.record_id === produktId);
        if (produkt?.fields.preis) {
          umsatz += (produkt.fields.preis * (s.fields.anzahl || 0));
        }
      }
    });

    return umsatz;
  })();

  // Top Produkte berechnen (nach Anzahl Bestellungen)
  const topProdukte = (() => {
    const produktStats: Record<string, { produkt: StaubsaugerProdukte; anzahl: number }> = {};

    // Vorbestellungen verarbeiten
    vorbestellungen.forEach(item => {
      const produktId = extractRecordId(item.fields.produkt);
      if (!produktId) return;

      if (!produktStats[produktId]) {
        const produkt = produkte.find(p => p.record_id === produktId);
        if (produkt) {
          produktStats[produktId] = { produkt, anzahl: 0 };
        }
      }

      if (produktStats[produktId]) {
        produktStats[produktId].anzahl += (item.fields.menge || 0);
      }
    });

    // Schnelle Vorbestellungen verarbeiten
    schnelleVorbestellungen.forEach(item => {
      const produktId = extractRecordId(item.fields.ausgewaehltes_produkt);
      if (!produktId) return;

      if (!produktStats[produktId]) {
        const produkt = produkte.find(p => p.record_id === produktId);
        if (produkt) {
          produktStats[produktId] = { produkt, anzahl: 0 };
        }
      }

      if (produktStats[produktId]) {
        produktStats[produktId].anzahl += (item.fields.anzahl || 0);
      }
    });

    return Object.values(produktStats)
      .sort((a, b) => b.anzahl - a.anzahl)
      .slice(0, 5);
  })();

  // Daten für Charts
  const chartDataProdukte = topProdukte.map(item => ({
    name: item.produkt.fields.produktname || 'Unbenannt',
    bestellungen: item.anzahl
  }));

  const chartDataPreisverteilung = produkte
    .filter(p => p.fields.preis)
    .map(p => ({
      name: p.fields.produktname || 'Unbenannt',
      preis: p.fields.preis || 0
    }));

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

  // Schnellbestellung erstellen
  async function handleSchnellbestellung() {
    if (!formData.ausgewaehltes_produkt || !formData.kunde_vorname || !formData.kunde_nachname || !formData.kunde_email) {
      showAlert('Fehlende Daten', 'Bitte alle Pflichtfelder ausfüllen', 'error');
      return;
    }

    try {
      setSubmitting(true);

      const data = {
        ausgewaehltes_produkt: createRecordUrl(APP_IDS.STAUBSAUGER_PRODUKTE, formData.ausgewaehltes_produkt),
        anzahl: formData.anzahl,
        kunde_vorname: formData.kunde_vorname,
        kunde_nachname: formData.kunde_nachname,
        kunde_email: formData.kunde_email,
        kunde_telefon: formData.kunde_telefon || undefined,
        notizen: formData.notizen || undefined
      };

      await LivingAppsService.createSchnelleVorbestellungEntry(data);

      showAlert('Vorbestellung erfolgreich', 'Die Schnellbestellung wurde erstellt');

      // Dialog schließen und Daten neu laden
      setDialogOpen(false);
      setFormData({
        ausgewaehltes_produkt: '',
        anzahl: 1,
        kunde_vorname: '',
        kunde_nachname: '',
        kunde_email: '',
        kunde_telefon: '',
        notizen: ''
      });

      await loadData();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Fehler beim Erstellen der Vorbestellung';
      showAlert('Fehler', message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  // Loading State
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-lg text-muted-foreground">Lade Dashboard...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-destructive" />
              <CardTitle>Fehler</CardTitle>
            </div>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={loadData} className="w-full">
              Erneut versuchen
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">

      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Staubsauger Dashboard</h1>
            <p className="text-muted-foreground mt-1">Übersicht über Produkte und Vorbestellungen</p>
          </div>

          <div className="flex items-center gap-2">
            {/* Dark Mode Toggle */}
            <Button
              variant="outline"
              size="icon"
              onClick={toggleDarkMode}
              className="shrink-0"
            >
              {darkMode ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>

            {/* Hauptaktion: Neue Schnellbestellung */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="gap-2">
                  <Plus className="h-5 w-5" />
                  Neue Schnellbestellung
                </Button>
              </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Neue Schnellbestellung erstellen</DialogTitle>
                <DialogDescription>
                  Erstellen Sie eine neue Vorbestellung für einen Kunden
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-4">
                {/* Produkt auswählen */}
                <div className="grid gap-2">
                  <Label htmlFor="produkt">Staubsauger-Modell *</Label>
                  <Select
                    value={formData.ausgewaehltes_produkt}
                    onValueChange={(value) => setFormData({...formData, ausgewaehltes_produkt: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Produkt auswählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {produkte.map(p => (
                        <SelectItem key={p.record_id} value={p.record_id}>
                          {p.fields.produktname || 'Unbenannt'}
                          {p.fields.preis && ` - ${p.fields.preis.toFixed(2)} €`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Anzahl */}
                <div className="grid gap-2">
                  <Label htmlFor="anzahl">Anzahl *</Label>
                  <Input
                    id="anzahl"
                    type="number"
                    min="1"
                    value={formData.anzahl}
                    onChange={(e) => setFormData({...formData, anzahl: parseInt(e.target.value) || 1})}
                  />
                </div>

                {/* Kundendaten */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="vorname">Vorname *</Label>
                    <Input
                      id="vorname"
                      value={formData.kunde_vorname}
                      onChange={(e) => setFormData({...formData, kunde_vorname: e.target.value})}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="nachname">Nachname *</Label>
                    <Input
                      id="nachname"
                      value={formData.kunde_nachname}
                      onChange={(e) => setFormData({...formData, kunde_nachname: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="email">E-Mail *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.kunde_email}
                    onChange={(e) => setFormData({...formData, kunde_email: e.target.value})}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="telefon">Telefonnummer</Label>
                  <Input
                    id="telefon"
                    type="tel"
                    value={formData.kunde_telefon}
                    onChange={(e) => setFormData({...formData, kunde_telefon: e.target.value})}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="notizen">Anmerkungen</Label>
                  <Textarea
                    id="notizen"
                    rows={3}
                    value={formData.notizen}
                    onChange={(e) => setFormData({...formData, notizen: e.target.value})}
                  />
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={submitting}>
                  Abbrechen
                </Button>
                <Button onClick={handleSchnellbestellung} disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Erstelle...
                    </>
                  ) : (
                    'Vorbestellung erstellen'
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto space-y-8">
        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Gesamte Vorbestellungen</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{gesamtVorbestellungen}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {vorbestellungen.length} Normal + {schnelleVorbestellungen.length} Schnell
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Verfügbare Produkte</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{produkte.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Im Katalog verfügbar
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Bestellte Einheiten</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{gesamtMenge}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Stück gesamt
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Geschätzter Umsatz</CardTitle>
              <Euro className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{geschaetzterUmsatz.toFixed(2)} €</div>
              <p className="text-xs text-muted-foreground mt-1">
                Basierend auf Preisen
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Produkte Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Top 5 Produkte</CardTitle>
              <CardDescription>Nach Anzahl der Bestellungen</CardDescription>
            </CardHeader>
            <CardContent>
              {chartDataProdukte.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartDataProdukte}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="bestellungen" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  Keine Daten verfügbar
                </div>
              )}
            </CardContent>
          </Card>

          {/* Preisverteilung */}
          <Card>
            <CardHeader>
              <CardTitle>Preisverteilung</CardTitle>
              <CardDescription>Produktpreise im Vergleich</CardDescription>
            </CardHeader>
            <CardContent>
              {chartDataPreisverteilung.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={chartDataPreisverteilung}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(item) => `${item.name}: ${item.preis}€`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="preis"
                    >
                      {chartDataPreisverteilung.map((_item, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-muted-foreground">
                  Keine Preisdaten verfügbar
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Produktübersicht */}
        <Card>
          <CardHeader>
            <CardTitle>Produktkatalog</CardTitle>
            <CardDescription>Alle verfügbaren Staubsauger-Modelle</CardDescription>
          </CardHeader>
          <CardContent>
            {produkte.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Noch keine Produkte vorhanden</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {produkte.map(produkt => (
                  <Card key={produkt.record_id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{produkt.fields.produktname || 'Unbenannt'}</CardTitle>
                          {produkt.fields.modellnummer && (
                            <CardDescription className="mt-1">
                              Modell: {produkt.fields.modellnummer}
                            </CardDescription>
                          )}
                        </div>
                        {produkt.fields.preis && (
                          <Badge variant="secondary" className="text-lg font-bold">
                            {produkt.fields.preis.toFixed(2)} €
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      {produkt.fields.beschreibung && (
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                          {produkt.fields.beschreibung}
                        </p>
                      )}

                      {/* Technische Daten */}
                      <div className="space-y-1 text-sm">
                        {produkt.fields.leistung && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Leistung:</span>
                            <span className="font-medium">{produkt.fields.leistung} W</span>
                          </div>
                        )}
                        {produkt.fields.fassungsvermoegen && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Fassungsvermögen:</span>
                            <span className="font-medium">{produkt.fields.fassungsvermoegen} L</span>
                          </div>
                        )}
                        {produkt.fields.gewicht && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Gewicht:</span>
                            <span className="font-medium">{produkt.fields.gewicht} kg</span>
                          </div>
                        )}
                        {produkt.fields.lautstaerke && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Lautstärke:</span>
                            <span className="font-medium">{produkt.fields.lautstaerke} dB</span>
                          </div>
                        )}
                      </div>

                      {produkt.fields.verfuegbarkeitsdatum && (
                        <div className="mt-3 pt-3 border-t flex items-center gap-2 text-sm">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Verfügbar ab:</span>
                          <span className="font-medium">
                            {format(new Date(produkt.fields.verfuegbarkeitsdatum), 'dd.MM.yyyy', { locale: de })}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Neueste Vorbestellungen */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Normale Vorbestellungen */}
          <Card>
            <CardHeader>
              <CardTitle>Neueste Vorbestellungen</CardTitle>
              <CardDescription>Letzte 5 vollständige Bestellungen</CardDescription>
            </CardHeader>
            <CardContent>
              {vorbestellungen.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Noch keine Vorbestellungen</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {vorbestellungen
                    .sort((a, b) => new Date(b.createdat).getTime() - new Date(a.createdat).getTime())
                    .slice(0, 5)
                    .map(vorbestellung => {
                      const produktId = extractRecordId(vorbestellung.fields.produkt);
                      const produkt = produktId ? produkte.find(p => p.record_id === produktId) : null;

                      return (
                        <div key={vorbestellung.record_id} className="border rounded-lg p-4 space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium">
                                {vorbestellung.fields.vorname} {vorbestellung.fields.nachname}
                              </p>
                              <p className="text-sm text-muted-foreground">{vorbestellung.fields.email}</p>
                            </div>
                            <Badge variant="outline">
                              {vorbestellung.fields.menge || 0}x
                            </Badge>
                          </div>

                          {produkt && (
                            <div className="flex items-center gap-2 text-sm">
                              <Package className="h-4 w-4 text-muted-foreground" />
                              <span>{produkt.fields.produktname || 'Unbekanntes Produkt'}</span>
                            </div>
                          )}

                          {vorbestellung.fields.bestelldatum && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              {format(new Date(vorbestellung.fields.bestelldatum), 'dd.MM.yyyy', { locale: de })}
                            </div>
                          )}

                          {vorbestellung.fields.anmerkungen && (
                            <p className="text-sm text-muted-foreground italic">
                              "{vorbestellung.fields.anmerkungen}"
                            </p>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Schnelle Vorbestellungen */}
          <Card>
            <CardHeader>
              <CardTitle>Schnellbestellungen</CardTitle>
              <CardDescription>Letzte 5 Schnellbestellungen</CardDescription>
            </CardHeader>
            <CardContent>
              {schnelleVorbestellungen.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Noch keine Schnellbestellungen</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {schnelleVorbestellungen
                    .sort((a, b) => new Date(b.createdat).getTime() - new Date(a.createdat).getTime())
                    .slice(0, 5)
                    .map(bestellung => {
                      const produktId = extractRecordId(bestellung.fields.ausgewaehltes_produkt);
                      const produkt = produktId ? produkte.find(p => p.record_id === produktId) : null;

                      return (
                        <div key={bestellung.record_id} className="border rounded-lg p-4 space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium">
                                {bestellung.fields.kunde_vorname} {bestellung.fields.kunde_nachname}
                              </p>
                              <p className="text-sm text-muted-foreground">{bestellung.fields.kunde_email}</p>
                            </div>
                            <Badge variant="outline">
                              {bestellung.fields.anzahl || 0}x
                            </Badge>
                          </div>

                          {produkt && (
                            <div className="flex items-center gap-2 text-sm">
                              <Package className="h-4 w-4 text-muted-foreground" />
                              <span>{produkt.fields.produktname || 'Unbekanntes Produkt'}</span>
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <CheckCircle2 className="h-4 w-4" />
                            {format(new Date(bestellung.createdat), 'dd.MM.yyyy HH:mm', { locale: de })} Uhr
                          </div>

                          {bestellung.fields.notizen && (
                            <p className="text-sm text-muted-foreground italic">
                              "{bestellung.fields.notizen}"
                            </p>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
