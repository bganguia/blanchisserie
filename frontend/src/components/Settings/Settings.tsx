import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Globe, 
  CreditCard,
  Truck,
  Clock,
  Mail,
  Phone,
  MapPin,
  Save,
  Eye,
  EyeOff
} from 'lucide-react';

export const Settings: React.FC = () => {
  const [activeSection, setActiveSection] = useState('general');
  const [showPassword, setShowPassword] = useState(false);
  const [settings, setSettings] = useState({
    // General Settings
    companyName: 'Blanchisserie Pro',
    companyEmail: 'contact@Blanchisserie.com',
    companyPhone: '+33 1 23 45 67 89',
    companyAddress: '123 Rue de la Laverie, 75001 Paris',
    
    // Notification Settings
    emailNotifications: true,
    smsNotifications: true,
    orderStatusUpdates: true,
    lowStockAlerts: true,
    customerReminders: true,
    
    // Business Settings
    workingHours: {
      monday: { open: '08:00', close: '18:00', closed: false },
      tuesday: { open: '08:00', close: '18:00', closed: false },
      wednesday: { open: '08:00', close: '18:00', closed: false },
      thursday: { open: '08:00', close: '18:00', closed: false },
      friday: { open: '08:00', close: '18:00', closed: false },
      saturday: { open: '09:00', close: '17:00', closed: false },
      sunday: { open: '10:00', close: '16:00', closed: true }
    },
    
    // Pricing Settings
    services: [
      { name: 'Lavage standard', price: 5.00, unit: 'kg' },
      { name: 'Nettoyage à sec', price: 15.00, unit: 'pièce' },
      { name: 'Repassage', price: 3.00, unit: 'pièce' },
      { name: 'Lavage délicat', price: 8.00, unit: 'kg' }
    ],
    
    // Delivery Settings
    deliveryZones: [
      { name: 'Zone 1 - Centre ville', radius: 5, price: 5.00 },
      { name: 'Zone 2 - Périphérie', radius: 10, price: 8.00 },
      { name: 'Zone 3 - Banlieue', radius: 20, price: 12.00 }
    ],
    
    // User Settings
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const menuItems = [
    { id: 'general', label: 'Général', icon: SettingsIcon },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'business', label: 'Horaires', icon: Clock },
    { id: 'pricing', label: 'Tarification', icon: CreditCard },
    { id: 'delivery', label: 'Livraison', icon: Truck },
    { id: 'security', label: 'Sécurité', icon: Shield },
    { id: 'appearance', label: 'Apparence', icon: Palette }
  ];

  const handleInputChange = (section: string, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: typeof prev[section as keyof typeof prev] === 'object' && prev[section as keyof typeof prev] !== null
        ? {
            ...(prev[section as keyof typeof prev] as object),
            [field]: value
          }
        : { [field]: value }
    }));
  };

  const handleSave = () => {
    // Here you would typically save to backend
    alert('Paramètres sauvegardés avec succès !');
  };

  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations de l'entreprise</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom de l'entreprise
            </label>
            <input
              type="text"
              value={settings.companyName}
              onChange={(e) => setSettings(prev => ({ ...prev, companyName: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email de contact
            </label>
            <input
              type="email"
              value={settings.companyEmail}
              onChange={(e) => setSettings(prev => ({ ...prev, companyEmail: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Téléphone
            </label>
            <input
              type="tel"
              value={settings.companyPhone}
              onChange={(e) => setSettings(prev => ({ ...prev, companyPhone: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Adresse
            </label>
            <input
              type="text"
              value={settings.companyAddress}
              onChange={(e) => setSettings(prev => ({ ...prev, companyAddress: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Préférences de notification</h3>
        <div className="space-y-4">
          {[
            { key: 'emailNotifications', label: 'Notifications par email', desc: 'Recevoir les notifications importantes par email' },
            { key: 'smsNotifications', label: 'Notifications SMS', desc: 'Recevoir les alertes urgentes par SMS' },
            { key: 'orderStatusUpdates', label: 'Mises à jour des commandes', desc: 'Notifications lors des changements de statut' },
            { key: 'lowStockAlerts', label: 'Alertes de stock faible', desc: 'Être averti quand le stock est bas' },
            { key: 'customerReminders', label: 'Rappels clients', desc: 'Envoyer des rappels automatiques aux clients' }
          ].map((item) => (
            <div key={item.key} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <h4 className="text-sm font-medium text-gray-900">{item.label}</h4>
                <p className="text-sm text-gray-500">{item.desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings[item.key as keyof typeof settings] as boolean}
                  onChange={(e) => setSettings(prev => ({ ...prev, [item.key]: e.target.checked }))}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderBusinessSettings = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Horaires d'ouverture</h3>
        <div className="space-y-3">
          {Object.entries(settings.workingHours).map(([day, hours]) => (
            <div key={day} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-20">
                <span className="text-sm font-medium text-gray-900 capitalize">
                  {day === 'monday' ? 'Lundi' :
                   day === 'tuesday' ? 'Mardi' :
                   day === 'wednesday' ? 'Mercredi' :
                   day === 'thursday' ? 'Jeudi' :
                   day === 'friday' ? 'Vendredi' :
                   day === 'saturday' ? 'Samedi' : 'Dimanche'}
                </span>
              </div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={!hours.closed}
                  onChange={(e) => handleInputChange('workingHours', day, { ...hours, closed: !e.target.checked })}
                  className="mr-2"
                />
                <span className="text-sm text-gray-600">Ouvert</span>
              </label>
              {!hours.closed && (
                <>
                  <input
                    type="time"
                    value={hours.open}
                    onChange={(e) => handleInputChange('workingHours', day, { ...hours, open: e.target.value })}
                    className="px-3 py-1 border border-gray-300 rounded text-sm"
                  />
                  <span className="text-gray-500">à</span>
                  <input
                    type="time"
                    value={hours.close}
                    onChange={(e) => handleInputChange('workingHours', day, { ...hours, close: e.target.value })}
                    className="px-3 py-1 border border-gray-300 rounded text-sm"
                  />
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderPricingSettings = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Tarification des services</h3>
        <div className="space-y-3">
          {settings.services.map((service, index) => (
            <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <input
                  type="text"
                  value={service.name}
                  onChange={(e) => {
                    const newServices = [...settings.services];
                    newServices[index].name = e.target.value;
                    setSettings(prev => ({ ...prev, services: newServices }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div className="w-24">
                <input
                  type="number"
                  step="0.01"
                  value={service.price}
                  onChange={(e) => {
                    const newServices = [...settings.services];
                    newServices[index].price = parseFloat(e.target.value);
                    setSettings(prev => ({ ...prev, services: newServices }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <div className="w-20">
                <select
                  value={service.unit}
                  onChange={(e) => {
                    const newServices = [...settings.services];
                    newServices[index].unit = e.target.value;
                    setSettings(prev => ({ ...prev, services: newServices }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                >
                  <option value="kg">kg</option>
                  <option value="pièce">pièce</option>
                  <option value="lot">lot</option>
                </select>
              </div>
              <span className="text-sm text-gray-500">€</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderDeliverySettings = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Zones de livraison</h3>
        <div className="space-y-3">
          {settings.deliveryZones.map((zone, index) => (
            <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <input
                  type="text"
                  value={zone.name}
                  onChange={(e) => {
                    const newZones = [...settings.deliveryZones];
                    newZones[index].name = e.target.value;
                    setSettings(prev => ({ ...prev, deliveryZones: newZones }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  placeholder="Nom de la zone"
                />
              </div>
              <div className="w-24">
                <input
                  type="number"
                  value={zone.radius}
                  onChange={(e) => {
                    const newZones = [...settings.deliveryZones];
                    newZones[index].radius = parseInt(e.target.value);
                    setSettings(prev => ({ ...prev, deliveryZones: newZones }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <span className="text-sm text-gray-500">km</span>
              <div className="w-24">
                <input
                  type="number"
                  step="0.01"
                  value={zone.price}
                  onChange={(e) => {
                    const newZones = [...settings.deliveryZones];
                    newZones[index].price = parseFloat(e.target.value);
                    setSettings(prev => ({ ...prev, deliveryZones: newZones }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
              <span className="text-sm text-gray-500">€</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Changer le mot de passe</h3>
        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mot de passe actuel
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={settings.currentPassword}
                onChange={(e) => setSettings(prev => ({ ...prev, currentPassword: e.target.value }))}
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                {showPassword ? <EyeOff className="w-4 h-4 text-gray-400" /> : <Eye className="w-4 h-4 text-gray-400" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nouveau mot de passe
            </label>
            <input
              type="password"
              value={settings.newPassword}
              onChange={(e) => setSettings(prev => ({ ...prev, newPassword: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Confirmer le nouveau mot de passe
            </label>
            <input
              type="password"
              value={settings.confirmPassword}
              onChange={(e) => setSettings(prev => ({ ...prev, confirmPassword: e.target.value }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderAppearanceSettings = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Personnalisation de l'interface</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Thème de couleur
            </label>
            <div className="flex space-x-3">
              {[
                { name: 'Bleu', color: 'bg-blue-600' },
                { name: 'Vert', color: 'bg-green-600' },
                { name: 'Violet', color: 'bg-purple-600' },
                { name: 'Orange', color: 'bg-orange-600' }
              ].map((theme) => (
                <button
                  key={theme.name}
                  className={`w-12 h-12 rounded-lg ${theme.color} hover:scale-105 transition-transform`}
                  title={theme.name}
                />
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mode d'affichage
            </label>
            <select className="w-full max-w-xs px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
              <option>Clair</option>
              <option>Sombre</option>
              <option>Automatique</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'general': return renderGeneralSettings();
      case 'notifications': return renderNotificationSettings();
      case 'business': return renderBusinessSettings();
      case 'pricing': return renderPricingSettings();
      case 'delivery': return renderDeliverySettings();
      case 'security': return renderSecuritySettings();
      case 'appearance': return renderAppearanceSettings();
      default: return renderGeneralSettings();
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
          <p className="text-gray-600 mt-1">Configurez votre application selon vos besoins</p>
        </div>
        <button
          onClick={handleSave}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
        >
          <Save className="w-4 h-4" />
          <span>Sauvegarder</span>
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Settings Menu */}
        <div className="lg:w-64">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <nav className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center px-3 py-2 text-left rounded-lg transition-colors ${
                      activeSection === item.id
                        ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className={`w-4 h-4 mr-3 ${
                      activeSection === item.id ? 'text-blue-600' : 'text-gray-500'
                    }`} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Settings Content */}
        <div className="flex-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};