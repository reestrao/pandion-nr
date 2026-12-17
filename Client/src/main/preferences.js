function handle_keyboard ()
{
	var key = event.keyCode;

	if ( key == 37 || key == 38 )
	// left or up: move selection to previous item in tree
	{
		var rows = document.getElementById( 'tree' ).rows;
		for ( var i = 0; i < rows.length; i++ )
			if ( rows(i).isCurrentSelection )
			{
				for( var j = i - 1; j >= 0 && rows(j).style.display == 'none'; --j );
				if ( j >= 0 )
					tree_select( rows(j) );
				break;
			}
		event.returnValue = false;
	}
	else if ( key == 39 || key == 40 )
	// right or down: move selection to next item in tree
	{
		var rows = document.getElementById( 'tree' ).rows;
		for ( var i = 0; i < rows.length; i++ )
			if ( rows(i).isCurrentSelection )
			{
				for( var j = i + 1; j < rows.length && rows(j).style.display == 'none'; ++j );
				if ( j < rows.length )
					tree_select( rows(j) );
				break;
			}
		event.returnValue = false;
	}
}

function tree_goto ( section )
{
	var rows = document.getElementById( 'tree' ).rows;
	for ( var i = 0; i < rows.length; i++ )
		if ( rows(i).section == section )
		{
			if ( ! rows(i).isCurrentSelection )
				tree_select( rows(i) );
			break;
		}
}

function tree ()
{
	var row = window.event.srcElement;
	while ( typeof row.section == 'undefined' )
		row = row.parentElement;

	if ( ! row.isCurrentSelection )
		tree_select( row );

	document.getElementById( 'tree' ).focus();
}

function tree_select ( row )
{
	external.globals( 'cfg' )( 'preferencessection' ) = row.section;
	row.style.backgroundColor = '#D9EBFB';
//	row.cells(0).style.color = 'highlighttext';
	document.getElementById( 'header' ).innerText = external.globals( 'Translator' ).Translate( 'preferences', row.section );
	document.getElementById( row.section ).style.display = 'block';

	var rows = row.parentElement.rows;
	for ( var i = 0; i < rows.length; i++ )
		if ( rows(i).isCurrentSelection )
		{
			tree_deselect( rows(i) );
			break;
		}

	row.isCurrentSelection = true;
}

function tree_deselect ( row )
{
	document.getElementById( row.section ).style.display = 'none';
	row.style.backgroundColor = '';
//	row.cells(0).style.color = '';
	row.isCurrentSelection = false;
}

function init ()
{
	external.globals( 'Translator' ).TranslateWindow( 'preferences', document );
	document.onselectstart = document.ondragstart = function(){return event.srcElement.tagName=='TEXTAREA'||event.srcElement.tagName=='INPUT'};
	document.oncontextmenu = function(){return !(event.srcElement.tagName=='INPUT'&&event.srcElement.type!='text')};
	var cfg = external.globals( 'cfg' );
	var doc = document.all;

	var tree = document.getElementById( 'tree' );
	tree.focus();
	tree_goto( external.wnd.params[1] == '' ? cfg( 'preferencessection' ) : external.wnd.params[1] );

	block_refresh();

	doc.msgnotinlist.checked = cfg( 'msgnotinlist' ).toString() == 'true';
	doc.startup.checked = external.FileExists( external.GetSpecialFolder( 0x0007 ) + '\\' + external.globals( 'softwarenamesafe' ) + '.lnk' )
		|| external.FileExists( external.GetSpecialFolder( 0x0018 ) + '\\' + external.globals( 'softwarenamesafe' ) + '.lnk' );

	doc.autoupdate.checked = external.globals( 'installupdates' ) == 'yes';

//	doc.filetransferhost.value = cfg( 'filetransferhost' );
//	doc.filetransferport.value = isNaN( parseInt( cfg( 'filetransferport' ), 10 ) ) ? 0 : parseInt( cfg( 'filetransferport' ), 10 );

	doc.attention.checked = cfg( 'attention' ).toString() == 'true';
	doc.history_store.checked = cfg( 'history_store' ).toString() == 'true';
	

	doc.soundmessage.checked = cfg( 'soundmessage' ).toString() == 'true';
	doc.soundonline.checked = cfg( 'soundonline' ).toString() == 'true';
	doc.soundattention.checked = cfg( 'soundattention' ).toString() == 'true';
	doc.soundoffline.checked = cfg( 'soundoffline' ).toString() == 'true';
	doc.soundmessagefile.value = cfg( 'soundmessagefile' );
	doc.soundonlinefile.value = cfg( 'soundonlinefile' );
	doc.soundattentionfile.value = cfg( 'soundattentionfile' );
	doc.soundofflinefile.value = cfg( 'soundofflinefile' );

	doc.authorization[ parseInt( cfg( 'authorization' ) ) ].checked = true;
	
	doc.idletime.value = cfg( 'idletime' ); // Загрузка времени бездействия
	doc.historylimit.value = cfg( 'historylimit' ); // Размер предварительно загружаемой истории
	doc.senderstyles.checked = cfg( 'senderstyles' ).toString() == 'true'; // Использовать формат текста отправителя
	doc.alertonline.checked = cfg( 'alertonline' ).toString() == 'true'; // Показывать уведомления, когда кто-либо подключается к сети
	doc.tabiconmode.value = cfg( 'tabiconmode' ); // Что отображать на вкладках чатов: аватар или статус
	doc.onewindow.checked = cfg( 'onewindow' ).toString() == 'true'; // Чаты и ростер в одном окне
	doc.onlytray.checked = cfg( 'onlytray' ).toString() == 'true'; // Складывать в трей при закрытии
	
	doc.tabbedchat.checked = cfg( 'tabbedchat' ).toString() == 'true';
	doc.emoticon.checked = cfg( 'emoticon' ).toString() == 'true';
	doc.flashingavatar.checked = cfg( 'flashingavatar' ).toString() == 'true';

	external.wnd.hide( false );
}

function ok ()
{
	var cfg = external.globals( 'cfg' );

	if ( save() )
	{
		if ( 6 == external.wnd.messageBox( true, external.globals( 'Translator' ).Translate( 'preferences', 'reconnect' ), external.globals( 'softwarename' ), 4 | 32 ) )
		{
			external.wnd.params[0].mode_new( -1, cfg( 'lastmsg' ) );
			external.globals( 'XMPPConnected' ) = false;
			external.wnd.params[0].Reconnect();
		}
	}

	external.wnd.params[0].SettingsSave();
	external.wnd.close();
}

function save ()
{
	var retval = false;
	var cfg = external.globals( 'cfg' );
	var doc = document.all;

//	if ( external.globals( 'HTTPEnginePort' ) != 0 && cfg( 'filetransferport' ) != doc.filetransferport.value && doc.filetransferport.value != 0 )
//	{
//		external.HTTPEngine.StopListening( external.globals( 'HTTPEnginePort' ) );
//		external.globals( 'HTTPEnginePort' ) = 0;
//		external.HTTPEngine.Listen( doc.filetransferport.value );
//	}
//	cfg( 'filetransferhost' ) = doc.filetransferhost.value;
//	cfg( 'filetransferport' ) = doc.filetransferport.value;

	var LocalStartupLink = external.GetSpecialFolder( 0x0007 ) + '\\' + external.globals( 'softwarenamesafe' ) + '.lnk';
	var CommonStartupLink = external.GetSpecialFolder( 0x0018 ) + '\\' + external.globals( 'softwarenamesafe' ) + '.lnk';
	if ( doc.startup.checked )
	{
		if ( external.FileExists( CommonStartupLink ) && external.FileExists( LocalStartupLink ) )
			external.File( LocalStartupLink ).Delete();
		if ( ! external.FileExists( CommonStartupLink ) && ! external.FileExists( LocalStartupLink ) )
		{
			var Shortcut = external.Shortcut;
			Shortcut.path = external.globals( 'cwd' ) + '..\\' + external.globals( 'softwarenamesafe' ) + '.exe';
			Shortcut.Arguments = '/minimized';
			Shortcut.IconLocation = external.globals( 'cwd' ) + '..\\images\\brand\\default.ico,0';
			Shortcut.Save( external.GetSpecialFolder( 0x0007 ) + '\\' + external.globals( 'softwarenamesafe' ) + '.lnk' );
		}
	}
	else
	{
		if ( external.FileExists( LocalStartupLink ) )
			external.File( LocalStartupLink ).Delete();
		if ( external.FileExists( CommonStartupLink ) )
			external.File( CommonStartupLink ).Delete();
	}

	external.globals( 'installupdates' ) = doc.autoupdate.checked ? 'yes' : 'no';

	cfg( 'msgnotinlist' ) = doc.msgnotinlist.checked;
	cfg( 'history_store' ) = doc.history_store.checked;

	if ( cfg( 'attention' ) != doc.attention.checked )
	{
		cfg( 'attention' ) = doc.attention.checked;
		external.wnd.params[0].mode_new( external.globals( 'cfg' )( 'lastmode' ), external.globals( 'cfg' )( 'lastmsg' ) );
	}
	cfg( 'soundmessage' ) = doc.soundmessage.checked;
	cfg( 'soundonline' ) = doc.soundonline.checked;
	cfg( 'soundattention' ) = doc.soundattention.checked;
	cfg( 'soundoffline' ) = doc.soundoffline.checked;
	cfg( 'soundmessagefile' ) = doc.soundmessagefile.value;
	cfg( 'soundonlinefile' ) = doc.soundonlinefile.value;
	cfg( 'soundattentionfile' ) = doc.soundattentionfile.value;
	cfg( 'soundofflinefile' ) = doc.soundofflinefile.value;
	
	cfg( 'idletime' ) = doc.idletime.value; // Установить время бездействия в качестве переменной пользователя и в качесте глобальной переменной
	external.globals( 'idletime') = cfg( 'idletime' );
	external.globals('RestartIdleManager')(); // Пересоздаём менеджер (сенсоры прочитают новое значение external.globals('idletime'))
	cfg( 'historylimit' ) = doc.historylimit.value; // Размер предварительно загружаемой истории
	cfg( 'senderstyles' ) = doc.senderstyles.checked; // Использовать формат текста отправителя
	cfg( 'alertonline' ) = doc.alertonline.checked; // Показывать уведомления, когда кто-либо подключается к сети
	cfg( 'tabiconmode' ) = doc.tabiconmode.value; // Что отображать на вкладках чатов: аватар или статус
	cfg( 'onewindow' ) = doc.onewindow.checked; // Чаты и ростер в одном окне
	cfg( 'onlytray' ) = doc.onlytray.checked; // Складывать в трей при закрытии
	
	cfg( 'tabbedchat' ) = doc.tabbedchat.checked;
	cfg( 'emoticon' ) = doc.emoticon.checked;
	cfg( 'flashingavatar' ) = doc.flashingavatar.checked;
	
	for ( var i = 0; i < doc.authorization.length; i++ )
		if ( doc.authorization[i].checked )
			cfg( 'authorization' ) = i;
	
	return retval;
}

function cancel ()
{
	UpdateIcons();
	external.wnd.close();
}

function block_row_click ()
{
	document.getElementById( 'block_btn_remove' ).disabled = false;
	document.getElementById( 'block_btn_view' ).disabled = false;
	var row = event.srcElement;
	while ( ! row.jid )
		row = row.parentElement;
	if ( row.isCurrentSelection )
		return;
	row.style.backgroundColor = 'highlight';
//	row.cells(0).style.color = 'highlighttext';
	var rows = row.parentElement.rows;
	for ( var i = 0; i < rows.length; i++ )
		if ( rows(i).isCurrentSelection )
		{
			rows(i).style.backgroundColor = '';
			rows(i).cells(0).style.color = '';
			rows(i).isCurrentSelection = false;
			break;
		}
	row.isCurrentSelection = true;
}

function block_remove()
{
	var rows = document.getElementById( 'block_list' ).rows;
	for ( var i = 0; i < rows.length; i++ )
		if ( rows(i).isCurrentSelection )
			external.wnd.params[0].dial_block( rows(i).jid );
}

function block_view_details ()
{
	var rows = document.getElementById( 'block_list' ).rows;
	for ( var i = 0; i < rows.length; i++ )
		if ( rows(i).isCurrentSelection )
		{
			external.wnd.params[0].dial_userinfo( rows(i).jid, '' );
			break;
		}
}

function block_refresh ()
{
	document.getElementById( 'block_btn_remove' ).disabled = true;
	document.getElementById( 'block_btn_view' ).disabled = true;
	var rows = document.getElementById( 'block_list' ).rows;
	for ( var i = 0; i < rows.length; i++ )
		rows.item(i).removeNode( true );
	var list = document.getElementById( 'block_list' );
	var keys = ( new VBArray( external.globals( 'block' ).Keys() ) ).toArray();
	for ( var i = 0; i < keys.length; i++ )
	{
		var row = list.insertRow(-1);
		row.jid = keys[i];
		row.attachEvent( 'onmousedown', block_row_click );
		var col = row.insertCell(-1);
		col.style.paddingLeft = '2px';
		col.innerText = keys[i];
	}
}

function pick_soundfile ( field )
{
	var dialog;
	try
	{
		var dialog = external.ComCtrl.ComDlg.GetFileName;
		if ( document.getElementById( field ).value.length )
			dialog.FileName = document.getElementById( field ).value;
		dialog.Flags = 4 | 256;
		dialog.Title = external.globals( 'Translator' ).Translate( 'preferences', 'choose_sound' );
		dialog.Filter = external.globals( 'Translator' ).Translate( 'preferences', 'file_audio' ) + ' (*.wav, *.mp3, *.wma)|*.wav;*.mp3;*.wma;*.midi;*.mid;*.au|' + external.globals( 'Translator' ).Translate( 'preferences', 'file_any' ) + '|*.*';
		document.getElementById( field ).value = dialog.DisplayOpen();
	}
	catch ( e )
	{
		return false;
	}
}

function tabiconmode_changed()
{
	var cfg = external.globals('cfg');
	
	var oldMode = cfg.Item('tabiconmode');
	var newMode = document.getElementById('tabiconmode').value;
	
	// временно подменяем
	cfg.Item('tabiconmode') = newMode;
	
	UpdateIcons();
	
	// возвращаем обратно
	cfg.Item('tabiconmode') = oldMode;
}

function UpdateIcons()
{
	var SessionPool = external.globals('ChatSessionPool');
	
	if ( !SessionPool || !SessionPool.Trackers )
		return;
	
	var keys = ( new VBArray( SessionPool.Trackers.Keys() ) ).toArray();
	
	for ( var i = 0; i < keys.length; i++ )
	{
		var Tracker = SessionPool.Trackers.Item( keys[i] );

		if ( Tracker && Tracker.UpdateTrackerIcon )
			Tracker.UpdateTrackerIcon();
	}
}