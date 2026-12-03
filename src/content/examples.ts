import type { Language } from '../types';

export interface ExampleCase {
  id: string;
  title: { it: string; en: string };
  summary: { it: string; en: string };
  message: (lang: Language) => string;
}

const specimens = [
  {
    id: 'library',
    title: { it: 'Conferma biblioteca', en: 'Library receipt' },
    summary: {
      it: 'Caso legittimo: SPF, DKIM e DMARC allineati al dominio From, catena Received coerente e link sullo stesso dominio.',
      en: 'Legitimate case: SPF, DKIM and DMARC aligned with From, coherent Received chain and same-domain link.'
    },
    build: (lang: Language) =>
      [
        'Authentication-Results: in1-smtp.messagingengine.com; dkim=pass header.i=@biblioteca.example header.s=sel2026; spf=pass (receiver.example: domain of notifiche@biblioteca.example designates 198.51.100.14 as permitted sender) smtp.mailfrom=notifiche@biblioteca.example; dmarc=pass (p=REJECT sp=REJECT) header.from=biblioteca.example',
        'Received: from mail.biblioteca.example (mail.biblioteca.example [198.51.100.14]) by in1-smtp.messagingengine.com with ESMTPS id k19si402190wrm; Wed, 04 Mar 2026 09:42:11 +0000',
        'Received: from prestiti-app02.internal (10.24.8.19) by mail.biblioteca.example with ESMTP; Wed, 04 Mar 2026 09:42:09 +0000',
        'DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=biblioteca.example; s=sel2026; h=from:to:subject:date:message-id; bh=47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=; b=SyntheticDkimSignatureExampleOnly',
        'Date: Wed, 04 Mar 2026 09:42:09 +0000',
        'Message-ID: <loan-4821-20260304@biblioteca.example>',
        'From: "Biblioteca Centrale" <segreteria@biblioteca.example>',
        'To: learner@lab.example',
        'Subject: ' + (lang === 'it' ? 'Conferma biblioteca · Prestito #4821' : 'Library receipt · Loan #4821'),
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        '',
        lang === 'it'
          ? 'Gentile utente,\n\nconfermiamo la registrazione del prestito #4821:\n- Titolo: Reti e Sicurezza dei Protocolli\n- Scadenza restituzione: 25 marzo 2026\n\nPuoi verificare lo stato del prestito accedendo direttamente al catalogo ufficiale:\nhttps://catalogo.biblioteca.example/prestiti/4821\n\nServizio Prestiti — Biblioteca Centrale'
          : 'Hello,\n\nWe confirm loan #4821 has been registered:\n- Title: Network and Protocol Security\n- Return due date: 25 March 2026\n\nYou can review your active loans directly on the official catalogue:\nhttps://catalogo.biblioteca.example/prestiti/4821\n\nCirculation Desk — Central Library'
      ].join('\r\n')
  },
  {
    id: 'sender-mismatch',
    title: { it: 'Mittente discordante', en: 'Sender mismatch' },
    summary: {
      it: 'Phishing classico: DMARC fallito su policy Reject, Reply-To esterno, assenza DKIM e link HTML mascherato verso IP.',
      en: 'Classic spoofing: DMARC fail under Reject policy, external Reply-To, missing DKIM and masked HTML link to a bare IP.'
    },
    build: (lang: Language) =>
      [
        'Authentication-Results: in1-smtp.messagingengine.com; spf=fail (receiver.example: domain of bounce@officina.example does not designate 198.51.100.42 as permitted sender) smtp.mailfrom=bounce@officina.example; dkim=none; dmarc=fail (p=REJECT) header.from=officina.example',
        'Received: from vps-relay-09.mailer-esterno.example ([198.51.100.42]) by in1-smtp.messagingengine.com with ESMTP id q7si918273wra; Wed, 04 Mar 2026 11:15:04 +0000',
        'Received: from localhost ([127.0.0.1]) by vps-relay-09.mailer-esterno.example with SMTP; Wed, 04 Mar 2026 11:15:02 +0000',
        'Date: Wed, 04 Mar 2026 11:15:02 +0000',
        'Message-ID: <20260304111502.8812@mailer-esterno.example>',
        'From: "Portale Officina" <ufficio@officina.example>',
        'Reply-To: supporto-verifica@portale-assistenza.example',
        'Return-Path: <bounce@mailer-esterno.example>',
        'To: learner@lab.example',
        'Subject: ' +
          (lang === 'it'
            ? 'Mittente discordante · Verifica immediata accesso portale'
            : 'Sender mismatch · Immediate portal verification required'),
        'MIME-Version: 1.0',
        'Content-Type: text/html; charset=UTF-8',
        '',
        lang === 'it'
          ? '<p>Avviso <strong>urgente</strong>: abbiamo rilevato un accesso anomalo al tuo profilo aziendale.</p><p>Per evitare la sospensione immediata delle credenziali, conferma la tua identità entro 2 ore:</p><p><a href="https://203.0.113.77/auth/sessione">https://portale.officina.example/riattiva</a></p><p>Se hai domande rispondi direttamente a questa email.</p>'
          : '<p><strong>Urgent</strong> notice: unusual sign-in activity was detected on your corporate profile.</p><p>To prevent immediate account suspension, verify your credentials within 2 hours:</p><p><a href="https://203.0.113.77/auth/session">https://portale.officina.example/reactivate</a></p><p>Reply directly to this email if you need assistance.</p>'
      ].join('\r\n')
  },
  {
    id: 'finance-request',
    title: { it: 'Richiesta amministrativa', en: 'Finance request' },
    summary: {
      it: 'BEC / Frode del CEO: autenticazione tecnica valida su casella gratuita, ma abuso di ruolo nel nome e urgenza sul pagamento.',
      en: 'BEC / CEO fraud: valid technical auth on a free mailbox, paired with executive display-name pretext and urgent payment request.'
    },
    build: (lang: Language) =>
      [
        'Authentication-Results: in1-smtp.messagingengine.com; dkim=pass header.i=@outlook.com header.s=20230601; spf=pass (receiver.example: domain of ufficio.esempio@outlook.com designates 203.0.113.18 as permitted sender) smtp.mailfrom=ufficio.esempio@outlook.com; dmarc=pass (p=NONE) header.from=outlook.com',
        'Received: from relay.webmail.example (relay.webmail.example [203.0.113.18]) by in1-smtp.messagingengine.com with ESMTPS id p4si551920wmb; Wed, 04 Mar 2026 14:08:22 +0000',
        'DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=outlook.com; s=20230601; h=from:to:subject:date:message-id; bh=47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=; b=SyntheticMailDkimExampleOnly',
        'Date: Wed, 04 Mar 2026 14:08:20 +0000',
        'Message-ID: <CAL-9928174@mail.outlook.com>',
        'From: "Direzione" <ufficio.esempio@outlook.com>',
        'To: learner@lab.example',
        'Subject: ' +
          (lang === 'it'
            ? 'Richiesta amministrativa · Aggiornamento urgente coordinate bancarie'
            : 'Finance request · Urgent bank details update'),
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        '',
        lang === 'it'
          ? 'Ciao,\n\nti scrivo dal mio recapito alternativo perché oggi sono in trasferta.\n\nAbbiamo necessità urgente di aggiornare le coordinate bancarie per il saldo fornitore prima della chiusura contabile delle 16:30:\n- Nuovo IBAN di prova: IT00X0000000000000000000000\n\nConfermami appena hai predisposto il bonifico senza attendere il rientro in sede.'
          : 'Hi,\n\nI am writing from my backup address as I am travelling today.\n\nWe urgently need to update the bank details for today’s supplier settlement before the 16:30 accounting cutoff:\n- New synthetic IBAN: GB00TEST00000000000000\n\nPlease confirm once the transfer is queued without waiting for me to return to the office.'
      ].join('\r\n')
  },
  {
    id: 'newsletter',
    title: { it: 'Newsletter', en: 'Newsletter' },
    summary: {
      it: 'Falso positivo comune: Return-Path di un fornitore ESP esterno, ma List-Id, ARC e DKIM allineata confermano il flusso.',
      en: 'Common false positive: external ESP Return-Path, explained by List-Id, ARC context and aligned DKIM signature.'
    },
    build: (lang: Language) =>
      [
        'Authentication-Results: in1-smtp.messagingengine.com; dkim=pass header.i=@spazio.example header.s=esp2026; spf=pass (receiver.example: domain of bounce@mailer.example designates 192.0.2.88 as permitted sender) smtp.mailfrom=bounce@mailer.example; dmarc=pass (p=QUARANTINE) header.from=spazio.example',
        'ARC-Seal: i=1; a=rsa-sha256; cv=none; d=in1-smtp.messagingengine.com; s=arc-2024; b=SyntheticArcSealExampleOnly',
        'Received: from out88.mailer.example (out88.mailer.example [192.0.2.88]) by in1-smtp.messagingengine.com with ESMTPS id r12si773100wrc; Wed, 04 Mar 2026 08:00:15 +0000',
        'DKIM-Signature: v=1; a=rsa-sha256; c=relaxed/relaxed; d=spazio.example; s=esp2026; h=from:to:subject:list-id:date; bh=47DEQpj8HBSa+/TImW+5JCeuQeRkm5NMpJWZG3hSuFU=; b=SyntheticEspDkimExampleOnly',
        'Date: Wed, 04 Mar 2026 08:00:12 +0000',
        'Message-ID: <issue-42-20260304@spazio.example>',
        'From: "Spazio Eventi" <eventi@spazio.example>',
        'Return-Path: <bounce@mailer.example>',
        'List-Id: "Programmazione settimanale" <news.spazio.example>',
        'List-Unsubscribe: <https://spazio.example/disiscrizione>',
        'To: learner@lab.example',
        'Subject: ' +
          (lang === 'it' ? 'Newsletter · Il programma della settimana' : 'Newsletter · This week’s programme'),
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        '',
        lang === 'it'
          ? 'Il programma della settimana:\n- Giovedì 18:30 · Laboratorio aperto di sicurezza email\n- Venerdì 17:00 · Analisi pratica degli header SMTP\n\nCalendario completo: https://spazio.example/programma\nPer gestire l’iscrizione: https://spazio.example/disiscrizione'
          : 'This week’s programme:\n- Thursday 18:30 · Open email security workshop\n- Friday 17:00 · Hands-on SMTP header triage\n\nFull schedule: https://spazio.example/programme\nManage subscription: https://spazio.example/unsubscribe'
      ].join('\r\n')
  },
  {
    id: 'incomplete',
    title: { it: 'Estratto incompleto', en: 'Incomplete extract' },
    summary: {
      it: 'Messaggio privo di header originali: dimostra perché senza intestazioni complete non è possibile esprimere un esito affidabile.',
      en: 'Text snippet without original headers: shows why no reliable verdict can be produced without full headers.'
    },
    build: (lang: Language) => (lang === 'it' ? 'Puoi verificare questo messaggio?' : 'Can you check this message?')
  }
];

export const examples: ExampleCase[] = specimens.map((s) => ({
  id: s.id,
  title: s.title,
  summary: s.summary,
  message: s.build
}));
