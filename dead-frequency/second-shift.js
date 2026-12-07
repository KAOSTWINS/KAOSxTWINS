export function makeSecondShift({byId, heading, image, button, persist, render, getProgress}) {
  // Text-first story interactions. Images add context without carrying clues alone.
  function newShift() {
    return { finds: [], ending: '', stamps: [] };
  }

  const shiftFinds = {
    manifest: {
      title: 'The two copies',
      label: 'Original manifest',
      body: 'Tavi slides both copies onto the table. His original has the Station 04 delivery crossed out and queued for the morning. The carbon slip from your station logs the same crate at 02:13, signed in your name.',
      quote: 'I’d remember driving up here. The Biscuit would hold a grudge.',
      sender: 'Postman · handwritten on the back'
    },
    latch: {
      title: 'The inside latch',
      label: 'Door latch',
      body: 'The latch is intact. Snow has melted into a thin crescent on the inside sill. You can see it from the table. From the stairs, the doorframe would hide it.',
      quote: 'Check the latch. Then tell me exactly what you saw, Four.',
      sender: 'Anchor · Channel 01'
    },
    radio: {
      title: 'The second voice',
      label: 'Receiver memory',
      body: 'On the evening broadcast, Ruckus tells the crew where he’ll leave spare jam. At 02:13 the receiver logs the same sentence, in his voice, with one word changed.',
      quote: 'I was asleep at two. I’m an idiot at very specific hours.',
      sender: 'Ruckus · Channel 03'
    },
    jar: {
      title: 'Strawberry, apparently',
      label: 'Supply crate',
      body: 'The jar is sealed. Tavi recognises the twine and the date he made the batch. He turns one corner of the crate toward you. Two fine marks sit beside the bright metal catch.',
      quote: 'If the Threadlings looked in, start with the catch. They’ll spend ten minutes on a washer and ignore the fruit.',
      sender: 'Moth · Channel 02'
    },
    moths: {
      title: 'The far side of the gorge',
      label: 'Bellmoth observation',
      body: 'With the porch light off, one Bellmoth settles on the rail and stays just long enough for its wings to go still. The rest go down the gorge. The receiver clicks behind you. You stay outside until the last light goes.',
      quote: 'Got the direction. Thank you, Four. I’ll ask the others to keep their porch lights low.',
      sender: 'Moth · Channel 02'
    }
  };

  const shiftEndings = {
    manifest: {
      stamp: 'Duplicate Manifest',
      label: 'File the discrepancy',
      title: 'Both copies stay on file.',
      body: 'Tavi takes a photograph of the papers side by side. Teo signs as witness and asks for the time, your words and the receiver log. The claim that somebody used your name stays open.',
      quote: 'Under “delivered to” he writes Station 04. He leaves the signature line empty.'
    },
    jar: {
      stamp: 'Breakfast at Four',
      label: 'Open the jam for breakfast',
      title: 'There’s toast before daylight.',
      body: 'You crack the seal and slide Tavi a plate. He accepts the toast, puts the strange slip under the sugar bowl, and steals the corner piece while you’re looking at the radio.',
      quote: 'On his way out, he writes: The normal delivery is at eight. I’ll knock twice.'
    },
    moths: {
      stamp: 'Porch Light Out',
      label: 'File the Bellmoth sighting',
      title: 'Three crossings before daylight.',
      body: 'Your report records the direction, a rough count and the moment one came to rest on the rail. Ivo copies it into the habitat log. By the time you return to the table, the paper under the jam jar has dried enough to curl.',
      quote: 'At Station 02, one porch light goes dark. Then One follows. Then Three.'
    }
  };

  function readShift(record) {
    const value = record?.shift;
    if (!value) return newShift();
    const validKeys = (list, source) => Array.isArray(list) ? [...new Set(list.filter(key => Object.hasOwn(source, key)))] : [];
    return {
      finds: validKeys(value.finds, shiftFinds),
      ending: Object.hasOwn(shiftEndings, value.ending) ? value.ending : '',
      stamps: validKeys(value.stamps, shiftEndings)
    };
  }

  const shiftSections = [
    ['dispatch','Dispatch'], ['room','Search Station 04'],
    ['porch','Bellmoth watch'], ['log','Shift log']
  ];

  function shiftPage(section) {
    const page = shiftSections.some(([key]) => key === section) ? section : 'dispatch';
    const progress = getProgress();
    const shift = progress.shift;
    const subnav = '<nav class="shift-nav toolbar" aria-label="Second shift">' + shiftSections.map(([key,label]) =>
      '<a class="button outline" href="#second-shift/' + key + '"' + (page === key ? ' aria-current="page"' : '') + '>' + label + '</a>'
    ).join('') + '</nav>';
    const head = heading('Fieldwatch · Station 04 · Second shift', 'Who signed for the jam?', 'Tavi’s first run is at eight. The crate has a receipt from 02:13.') + subnav;
    if (page === 'dispatch') {
      return head + '<div class="detail-grid"><figure class="shift-plate">' + image('shift-arrival','Tavi holds a clipboard at the door to Station 04. A jar of strawberry jam sits on the table.')
        + '<figcaption class="caption">Postman · Station 04 doorway · Before first light</figcaption></figure>'
        + '<article class="panel"><h2>The Biscuit never left.</h2><p>Tavi parks at the foot of the stairs. That much, you hear. He brings two creased slips inside and sets them down beside the jam.</p>'
        + '<blockquote>“The Biscuit was at Basecamp all night. I checked my route sheet before I drove over.”<small>Postman · handwritten note</small></blockquote>'
        + '<div class="actions">' + button('Compare the slips','shift-find','manifest','primary') + '<a class="button outline" href="#second-shift/room">Look around the room</a></div>'
        + '<div class="shift-evidence" id="shift-evidence" hidden></div></article></div>';
    }
    if (page === 'room') {
      const targets = [['latch','Door latch'], ['radio','Receiver'], ['jar','Jam crate']];
      return head + '<div class="shift-room"><figure class="shift-room-art">'
        + image('shift-room','Inside Station 04. The entry door is on the left, the receiver sits by the windows, and the jam crate is at the right.')
        + targets.map(([id,label],i) => '<button class="shift-pin shift-pin-' + id + '" data-action="shift-find" data-value="' + id
          + '" aria-label="' + (i+1) + ' · Inspect ' + label + ' on image" type="button">' + (i+1) + '</button>').join('')
        + '</figure><div class="toolbar" aria-label="Inspect objects by name">' + targets.map(([id,label]) => button(label,'shift-find',id)).join('') + '</div></div>'
        + '<div class="shift-evidence panel" id="shift-evidence"><h2>What caught your eye?</h2><p>Choose a point in the room or an object from the list to inspect it.</p></div>';
    }
    if (page === 'porch') {
      const observed = shift.finds.includes('moths');
      return head + '<div class="detail-grid"><figure class="shift-plate">' + image('shift-moths','A blue-green Bellmoth rests on the dark porch railing as others drift into the gorge.')
        + '<figcaption class="caption">Porch · Southeast rim · First light</figcaption></figure>'
        + '<article class="panel"><h2>Down past the rail.</h2><p>Three lights move above the spruces. A fourth circles the porch lamp. Ivo asks you to switch it off, then stand back from the rail.</p>'
        + '<div class="actions">' + button(observed ? 'Revisit the observation' : 'Turn off the porch light and watch','shift-find','moths','primary') + '</div>'
        + '<div class="shift-evidence" id="shift-evidence"' + (observed ? '' : ' hidden') + '>' + (observed ? evidenceMarkup('moths') : '') + '</div></article></div>';
    }
    const ending = shiftEndings[shift.ending];
    const unlocked = {
      manifest: shift.finds.includes('manifest') && shift.finds.includes('radio'),
      jar: shift.finds.includes('jar'),
      moths: shift.finds.includes('moths')
    };
    const hints = {
      manifest: 'Compare both slips at dispatch and check the receiver in the room.',
      jar: 'Inspect the supply crate in the room.',
      moths: 'Watch the Bellmoths from the porch.'
    };
    return head + '<div class="detail-grid"><section class="panel"><p class="eyebrow">End-of-shift report</p>'
      + (ending ? '<h2>' + ending.title + '</h2><p>' + ending.body + '</p><blockquote>' + ending.quote + '</blockquote>'
        + '<p class="badge">Stamp earned · ' + ending.stamp + '</p><div class="actions">' + button('Replay the second shift','shift-replay') + '</div>'
        : '<h2>What goes on record?</h2><p>Choose how to end this run. Earned stamps carry over when you replay.</p><div class="shift-options">'
          + Object.entries(shiftEndings).map(([id,choice]) => '<div>' + (unlocked[id] ? button(choice.label,'shift-end',id,'primary') : '<strong>' + choice.label + '</strong><p>' + hints[id] + '</p>') + '</div>').join('') + '</div>')
      + '</section><aside class="panel"><h2>Your notebook</h2>'
      + (shift.finds.length ? '<ul>' + shift.finds.map(id => '<li>' + shiftFinds[id].label + '</li>').join('') + '</ul>' : '<p>The page is blank. There’s a delivery to check, a room to search, and a porch light to switch off.</p>')
      + '<h3>Shift stamps · ' + shift.stamps.length + ' of 3</h3>' + (shift.stamps.length ? '<ul>' + shift.stamps.map(id => '<li>' + shiftEndings[id].stamp + '</li>').join('') + '</ul>' : '<p>Finish a run to earn a stamp.</p>')
      + '<p class="caption">' + (progress.enabled ? 'This notebook is saved on this device.' : 'This notebook lasts for this visit. Device saving is available in the Collection settings.') + '</p><a class="text-link" href="#album">Collection settings</a></aside></div>';
  }

  function evidenceMarkup(id) {
    const entry = shiftFinds[id];
    let exhibit = '';
    if (id === 'manifest') {
      exhibit = '<figure class="shift-document">' + image('shift-manifest','Original delivery paperwork on a wooden desk beside a sealed jar of jam.')
        + '<figcaption class="caption">Station 04 · Carbon slip · Received 02:13</figcaption></figure>'
        + '<dl class="shift-ledger"><div><dt>Original route sheet</dt><dd>08:00 · Pending · Tavi Kereki</dd></div>'
        + '<div><dt>Station carbon slip</dt><dd>02:13 · Received · Signature recorded in your name</dd></div></dl>';
    }
    if (id === 'radio') {
      exhibit = '<dl class="shift-ledger"><div><dt>21:52 · Earlier broadcast</dt><dd>“Leave the jar by the outside latch.”</dd></div>'
        + '<div><dt>02:13 · Recovered transmission</dt><dd>“Leave the jar by the <strong>inside</strong> latch.”</dd></div></dl>';
    }
    return '<h2 tabindex="-1">' + entry.title + '</h2><p>' + entry.body + '</p>' + exhibit + '<blockquote>“' + entry.quote + '”<small>' + entry.sender
      + '</small></blockquote><a class="text-link" href="#second-shift/log">Open the shift log</a>';
  }

  function shiftAction(action, value) {
    const progress = getProgress();
    const shift = progress.shift;
    if (action === 'shift-find' && Object.hasOwn(shiftFinds,value)) {
      const output = byId('shift-evidence');
      if (!output) return;
      if (!shift.finds.includes(value)) {
        shift.finds.push(value);
        persist();
      }
      output.innerHTML = evidenceMarkup(value);
      output.hidden = false;
      output.querySelector('h2').focus();
    } else if (action === 'shift-end' && !shift.ending && Object.hasOwn(shiftEndings,value)) {
      const ready = value === 'manifest' ? shift.finds.includes('manifest') && shift.finds.includes('radio')
        : shift.finds.includes(value);
      if (!ready) return;
      shift.ending = value;
      if (!shift.stamps.includes(value)) shift.stamps.push(value);
      persist();
      render({moveFocus:true});
    } else if (action === 'shift-replay') {
      progress.shift = { ...newShift(), stamps: shift.stamps };
      persist();
      location.hash = 'second-shift/dispatch';
    }
  }

  return { newShift, readShift, shiftPage, shiftAction };
}
