import { bi } from '../../types';

export const QR_SIM_TEXT = {
  'parking-meter': bi('Parcometro', 'Parking meter'),
  'qr-reader': bi('Lettore QR', 'QR reader'),
  'official-app': bi('App ufficiale', 'Official app'),
  simulation: bi('Simulazione', 'Simulation'),
  'a-qr-code-on-the-parking': bi('Un codice QR sul parcometro', 'A QR code on the parking meter'),
  'a-fake-scene-with-an-invented': bi(
    'Una scena finta con città, app e domini inventati: nessun codice viene letto davvero e nessun collegamento si apre.',
    'A fake scene with an invented city, app and domains: no code is really read and no link opens.'
  ),
  'in-the-scene-you-must-pay': bi(
    'Nella scena: devi pagare la sosta e sul parcometro c’è un QR.',
    'In the scene: you must pay for parking and there is a QR on the meter.'
  ),
  'simulated-scene': bi('Scena simulata', 'Simulated scene'),
  tools: bi('Strumenti', 'Tools'),
  'on-the-meter-pay-here-with': bi(
    'Sul parcometro: «Paga qui con il telefono» e un codice QR.',
    'On the meter: “Pay here with your phone” and a QR code.'
  ),
  'touch-the-qr': bi('Tocca il QR', 'Touch the QR'),
  'read-the-sign': bi('Leggi il cartello', 'Read the sign'),
  'camera-qr-reader': bi('Lettore QR della fotocamera', 'Camera QR reader'),
  'point-at-the-meters-qr': bi('Inquadra il QR del parcometro', 'Point at the meter’s QR'),
  'address-preview': bi('Anteprima dell’indirizzo', 'Address preview'),
  'domain-age': bi('Età dominio', 'Domain age'),
  'open-the-link': bi('Apri il collegamento', 'Open the link'),
  cancel: bi('Annulla', 'Cancel'),
  'the-citys-official-app-already-installed': bi(
    'L’app ufficiale del Comune, già installata sul telefono.',
    'The city’s official app, already installed on the phone.'
  ),
  'pay-for-parking': bi('Paga la sosta', 'Pay for parking'),
  'report-to-the-city': bi('Segnala al Comune', 'Report to the city'),
  'leave-the-qr-alone': bi('Lascia perdere il QR', 'Leave the QR alone')
} as const;
