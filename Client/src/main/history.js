var gQUERY, gCOUNT, gPRINTDAY;
var history_order = 1;
var gActiveDay = null;  // ← ДОБАВЛЕНО: хранит текущую активную дату

function init ()
{
	external.globals( 'Translator' ).TranslateWindow( 'history', document );
	document.oncontextmenu = function(){return !(event.srcElement.tagName=='INPUT'&&event.srcElement.type!='text')};
	var cfg = external.globals( 'cfg' );
	var myjid = cfg( 'username' ) + '@' + cfg( 'server' );
	var mynick = ( cfg( 'nick' ).length ? cfg( 'nick' ) : cfg( 'username' ) ).replace( /&/mg, '&amp;' ).replace( / {2}/mg, ' &nbsp;' ).replace( /</mg, '&lt;' ).replace( />/mg, '&gt;' ).replace( /\n/mg, ' &nbsp;' );
	var theirjid = external.wnd.params[1];
	var theirnick = theirjid;
	if ( external.globals( 'ClientRoster' ).Items.Exists( theirjid ) )
		theirnick = external.globals( 'ClientRoster' ).Items.Item( theirjid ).Name;
	theirnick = theirnick.replace( /&/mg, '&amp;' ).replace( / {2}/mg, ' &nbsp;' ).replace( /</mg, '&lt;' ).replace( />/mg, '&gt;' ).replace( /\n/mg, ' &nbsp;' );
	document.getElementById( 'printmynick' ).innerText = mynick;
	document.getElementById( 'printmyjid' ).innerText = myjid;
	document.getElementById( 'printtheirnick' ).innerText = theirnick;
	document.getElementById( 'printtheirjid' ).innerText = theirjid;
	document.getElementById( 'print_name' ).innerText = external.globals( 'softwarename' );
	document.getElementById( 'search' ).focus();
	document.getElementById( 'statusfield2' ).innerText = theirjid;
	document.getElementById( 'loading' ).innerHTML = external.globals( 'Translator' ).Translate( 'history', 'loading' );
	bottom_order();
	setTimeout( 'filter( "" )', 0 );
	external.wnd.hide( false );
}

function addClass(el, className) {
    if (el.className.indexOf(className) == -1) {
        el.className += ' ' + className;
    }
}
function removeClass(el, className) {
    el.className = el.className.replace(' ' + className, '');
}

function history_iverter() 
{
   if (history_order) {
      history_order = 0;
   } else {
      history_order = 1;
   }
   
   bottom_order();
   
   filter( document.getElementById( 'search' ).value );
 }

function bottom_order() 
{
   var image_order = document.getElementById( 'history_order' );
   if (history_order) {
      image_order.src = '../images/history/order_up.png';
   } else {
      image_order.src = '../images/history/order_down.png';
   }
}

function filter ( query )
{
	gQUERY = query.replace( /%/mg, '%25' ).replace( /\r/mg, '%0d' ).replace( /\n/mg, '%0a' ).toLowerCase();
	last = '';
	date = '';
	var log = document.getElementById( 'log' );
	log.innerHTML = document.getElementById( 'loading' ).outerHTML;
	var wnd = external.wnd.params[0];
	var cfg = external.globals( 'cfg' );
	var filepath = external.globals( 'usersdir' ) + 'Profiles\\' + cfg( 'username' ) + '@' + cfg( 'server' ) + '\\' + ( new MD5() ).digest( external.wnd.params[1] ) + '.log';
	if ( external.FileExists( filepath ) )
	{
		var file = external.file( filepath );
		var date = '';
		var elem;
		gCOUNT = 0;
      
      var lines = [];
      while ( ! file.AtEnd )
      {  
         var line = file.ReadLine();
         if ( gQUERY.length )
				if ( line.toLowerCase().indexOf( gQUERY, 21 ) == -1 )
					continue;
         if ( line.length < 21 )
				continue;
         lines.push(line);
      }
		file.Close()
      
      var orderindex = 0;
      if (history_order) 
         orderindex = lines.length - 1;

      for(var i=0; i < lines.length; i++)
		{
         var line = lines[orderindex];
			
			var stamp = line.substr( 0, 8 );
			if ( date != stamp )
			{
				if ( ! document.getElementById( stamp ) )
				{
					log.insertAdjacentHTML( 'beforeEnd',
					'<DIV class=date day="' + stamp + '" ' +
					'onmousedown="toggle( this )" ' +
/*					'onmouseover="this.className=\'date-over\';// document.getElementById( this.day ).className = \'day-over\';" ' +
					'onmouseout="this.className=\'date\';// document.getElementById( this.day ).className = \'day\';" ' +*/
					'onmouseover="if (this.className != \'date-active\') this.className=\'date-over\';" ' +
					'onmouseout="if (this.className != \'date-active\') this.className=\'date\';" ' +
					'>' +
					'<NOBR>' +
					'<SPAN class=noprint>' +
					'<IMG title="' + external.globals( 'Translator' ).Translate( 'history', 'tooltip_print' ) + '" ' +
					'onmousedown="event.cancelBubble = true" ' +
					'onclick="printer(\'' + stamp + '\');" ' +
					'style="cursor: hand" ' +
					'align=right ' +
					'src="../images/history/printer.png"' +
					'>' +
					'<IMG title="' + external.globals( 'Translator' ).Translate( 'history', 'tooltip_save' ) + '" ' +
					'onmousedown="event.cancelBubble = true" ' +
					'onclick="save(\'' + stamp + '\');" ' +
					'style="cursor: hand" ' +
					'align=right ' +
					'src="../images/history/disk.png"' +
					'>' +
					'</SPAN> ' + ( new Date( stamp.substr( 0, 4 ), stamp.substr( 4, 2 ) - 1, stamp.substr( 6, 2 ) ) ).toLocaleDateString() +
					'</NOBR>' +
					'</DIV>'
					);
				}
				date = stamp;
			}
         
         if (history_order)
            orderindex--;
         else 
            orderindex++;
            
			++gCOUNT;
		}
	}
	document.getElementById( 'statusfield1' ).innerText = gCOUNT == 1 ? external.globals( 'Translator' ).Translate( 'history', 'one_message' ) : external.globals( 'Translator' ).Translate( 'history', 'many_messages', [ gCOUNT ] );
	if ( ! gCOUNT )
		document.getElementById( 'loading' ).innerText = external.globals( 'Translator' ).Translate( 'history', 'empty' );
	else
		document.getElementById( 'loading' ).style.display = 'none';
	
	var lastDayHeader = log.children(1);
	if (lastDayHeader) {
		toggle(lastDayHeader);
	}
}

function toggle ( bar )
{
	var day = bar.day;
	var elem = document.getElementById( 'messages' );
	
	// ← ДОБАВЛЕНО: убираем класс с предыдущей активной даты
	if (gActiveDay && gActiveDay != bar) {
		gActiveDay.className = 'date';
	}
	
	// ← ДОБАВЛЕНО: устанавливаем класс для текущей даты
	bar.className = 'date-active';
	gActiveDay = bar;
	
	elem.innerHTML = '';
    
	if ( elem.children.length )
		return;	

/*	var wnd = external.wnd.params[0];*/
	var cfg = external.globals( 'cfg' );
	var filepath = external.globals( 'usersdir' ) + 'Profiles\\' + cfg( 'username' ) + '@' + cfg( 'server' ) + '\\' + ( new MD5() ).digest( external.wnd.params[1] ) + '.log';

	var file = external.file( filepath );

	var theirnick = external.wnd.params[1];
	if ( external.globals( 'ClientRoster' ).Items.Exists( external.wnd.params[1] ) )
		theirnick = external.globals( 'ClientRoster' ).Items.Item( external.wnd.params[1] ).Name;

	var OUT = '<DIV class=send><NOBR>' + ( cfg( 'nick' ).length ? cfg( 'nick' ) : cfg( 'username' ) ).replace( /&/mg, '&amp;' ).replace( / {2}/mg, ' &nbsp;' ).replace( /</mg, '&lt;' ).replace( />/mg, '&gt;' ).replace( /\n/mg, ' &nbsp;' ) + '</NOBR></DIV>';
	var IN = '<DIV class=recv><NOBR>' + theirnick.replace( /&/mg, '&amp;' ).replace( / {2}/mg, ' &nbsp;' ).replace( /</mg, '&lt;' ).replace( />/mg, '&gt;' ).replace( /\n/mg, ' &nbsp;' ) + '</NOBR></DIV>';
	var last = '';
	while ( ! file.AtEnd )
	{
		var line = file.ReadLine();
		if ( line.substr( 0, 8 ) != day )
			continue;
		if ( gQUERY.length )
			if ( line.toLowerCase().indexOf( gQUERY, 19 ) == -1 )
				continue;
		var fields = line.split( ';', 2 );
		if ( fields.length != 2 )
			continue;
		if ( gQUERY.length || last != fields[1] )
			elem.insertAdjacentHTML( 'beforeEnd', ( last = fields[1] ) == 'in' ? IN : OUT );
		else
			elem.insertAdjacentText( 'beforeEnd', '\n' );
		elem.insertAdjacentText( 'beforeEnd', '[' + fields[0].substring( 9, 14 ) + '] ' );
		elem.insertAdjacentText( 'beforeEnd', unescape( line.substr( fields[0].length + fields[1].length + 2 ) ) );
	}
	file.Close()
}

function receive ( params )
{
	var time = params[0];
	var txt = params[1];
	var recv_send = params[2];
	
	if ( gQUERY.length && txt.indexOf( gQUERY ) == -1 )
		return;
	
	var stamp = time.substr( 0, 8 );

	// ← КЛЮЧЕВАЯ ПРОВЕРКА: добавляем ТОЛЬКО если дата совпадает с активной
	if ( !gActiveDay || gActiveDay.day !== stamp ) {
		return;
	}
	
	var mess = document.getElementById( 'messages' );
	var cfg = external.globals( 'cfg' );
	var theirnick = external.wnd.params[1];
	
	if ( external.globals( 'ClientRoster' ).Items.Exists( external.wnd.params[1] ) )
		theirnick = external.globals( 'ClientRoster' ).Items.Item( external.wnd.params[1] ).Name;
	
	var OUT = '<DIV class=send><NOBR>' + ( cfg( 'nick' ).length ? cfg( 'nick' ) : cfg( 'username' ) ).replace( /&/mg, '&amp;' ).replace( / {2}/mg, ' &nbsp;' ).replace( /</mg, '&lt;' ).replace( />/mg, '&gt;' ).replace( /\n/mg, ' &nbsp;' ) + '</NOBR></DIV>';
	var IN = '<DIV class=recv><NOBR>' + theirnick.replace( /&/mg, '&amp;' ).replace( / {2}/mg, ' &nbsp;' ).replace( /</mg, '&lt;' ).replace( />/mg, '&gt;' ).replace( /\n/mg, ' &nbsp;' ) + '</NOBR></DIV>';
	
	// Анализ последнего сообщения для компактного отображения
	var divs = mess.getElementsByTagName('DIV');
	var lastClass = (divs.length > 0) ? divs[divs.length - 1].className : '';
	
	// Добавляем префикс отправителя или только перенос
	if (gQUERY.length || divs.length === 0 || 
		(lastClass == 'send' && recv_send) || 
		(lastClass == 'recv' && !recv_send)) {
		mess.insertAdjacentHTML( 'beforeEnd', recv_send ? IN : OUT );
	} else {
		mess.insertAdjacentText( 'beforeEnd', '\n' );
	}
	
	// Добавляем временную метку и текст
	mess.insertAdjacentText( 'beforeEnd', '[' + time.substring( 9, 14 ) + '] ' );
	mess.insertAdjacentText( 'beforeEnd', txt );
	
	// Обновляем счётчик и статус
	++gCOUNT;
	document.getElementById( 'statusfield1' ).innerText = gCOUNT == 1 ? 
		external.globals( 'Translator' ).Translate( 'history', 'one_message' ) : 
		external.globals( 'Translator' ).Translate( 'history', 'many_messages', [ gCOUNT ] );
	
	document.getElementById( 'loading' ).style.display = 'none';
}

function history_clear ()
{
	var jid = external.wnd.params[1];
	var path = external.globals( 'usersdir' ) + 'Profiles\\' + external.globals( 'cfg' )( 'username' ) + '@' + external.globals( 'cfg' )( 'server' ) + '\\';
	var f = path + ( new MD5() ).digest( jid ) + '.log';
	var b = path + 'Message Cache\\' + ( new MD5() ).digest( jid ) + '.buffer';
	if ( ! external.FileExists( f ) )
	{
		return false;
	}
	if ( 6 != external.wnd.messageBox( true, external.globals( 'Translator' ).Translate( 'history', 'delete_confirm', [ jid ] ), external.globals( 'softwarename' ), 4 | 48 ) )
		return;
	try
	{
		external.file( b ).Delete();
		external.file( f ).Delete();
	}
	catch ( e )
	{
		external.wnd.messageBox( true, external.globals( 'Translator' ).Translate( 'history', 'delete_cannot', [ e.description ] ), external.globals( 'softwarename' ), 0 | 48 );
	}
	document.getElementById( 'log' ).innerHTML = document.getElementById( 'loading' ).outerHTML;
	document.getElementById( 'loading' ).innerHTML = external.globals( 'Translator' ).Translate( 'history', 'loading' );
	document.getElementById( 'loading' ).style.display = 'block';
	setTimeout( 'filter( "" )', 0 );
}

function save ( day )
{
	var wnd = external.wnd.params[0];
	var cfg = external.globals( 'cfg' );
	var historypath = external.globals( 'usersdir' ) + 'Profiles\\' + cfg( 'username' ) + '@' + cfg( 'server' ) + '\\' + ( new MD5() ).digest( external.wnd.params[1] ) + '.log';

	try
	{
		if ( ! external.FileExists( historypath ) )
		{
			external.wnd.messageBox( true, external.globals( 'Translator' ).Translate( 'history', 'empty' ), external.globals( 'softwarename' ), 0 | 48 );
			return false;
		}
	}
	catch ( e )
	{
		external.wnd.messageBox( true, external.globals( 'Translator' ).Translate( 'history', 'error_open' ), external.globals( 'softwarename' ), 0 | 48 );
		return false;
	}

	var dialog, path;
	try
	{
		dialog = external.ComCtrl.ComDlg.GetFileName;
		dialog.Flags = 32768 | 2;
		dialog.Filter = 'HTML (*.html, *.htm)|*.html;*.htm|Text (*.txt)|*.txt|XML (*.xml)|*.xml|Any file|*.*';
		path = dialog.DisplaySave();
	}
	catch ( e )
	{
		return false;
	}

	var filetype;
	if ( dialog.FilterIndex == 1 )
	{
		filetype = 'html';
		if ( path.substr( path.length - 5, 5 ) != '.html' )
			path += '.html';
	}
	else if ( dialog.FilterIndex == 2 )
	{
		filetype = 'txt';
		if ( path.substr( path.length - 4, 4 ) != '.txt' )
			path += '.txt';
	}
	else if ( dialog.FilterIndex == 3 )
	{
		filetype = 'xml';
		if ( path.substr( path.length - 4, 4 ) != '.xml' )
			path += '.xml';
	}

	try
	{
		if ( external.FileExists( path ) )
			external.file( path ).Delete();
		var save = external.file( path );
	}
	catch ( e )
	{
		external.wnd.messageBox( true, external.globals( 'Translator' ).Translate( 'history', 'error_save', [ e.description ] ), external.globals( 'softwarename' ), 0 | 48 );
		return false;
	}

	try
	{
		var archive = external.file( historypath );
	}
	catch ( e )
	{
		external.wnd.messageBox( true, external.globals( 'Translator' ).Translate( 'history', 'error_open' ), external.globals( 'softwarename' ), 0 | 48 );
		return false;
	}

	if ( filetype == 'txt' )
	{
		var maxnamelength = 15;
		var maxfilewidth = 72;

		var mynick = ( cfg( 'nick' ).length ? cfg( 'nick' ) : cfg( 'username' ) ).substr( 0, maxnamelength + 1 );
		var theirnick = external.wnd.params[1];
		if ( external.globals( 'ClientRoster' ).Items.Exists( external.wnd.params[1] ) )
			theirnick = external.globals( 'ClientRoster' ).Items.Item( external.wnd.params[1] ).Name;
		theirnick = theirnick.substr( 0, maxnamelength + 1 );
		if ( mynick.charAt( maxnamelength ) != '' && mynick.charAt( maxnamelength ) != ' ' )
			if ( mynick.indexOf( ' ' ) > 0 )
				mynick = mynick.substr( 0, mynick.lastIndexOf( ' ' ) );
		if ( theirnick.charAt( maxnamelength ) != '' && theirnick.charAt( maxnamelength ) != ' ' )
			if ( theirnick.indexOf( ' ' ) > 0 )
				theirnick = theirnick.substr( 0, theirnick.lastIndexOf( ' ' ) );

		save.WriteLine( '* * * * * * * * * * * * * * * * * * * * * * * * * * * * * *' );
		save.WriteLine( '' );
		save.WriteLine( '              ' + external.globals( 'softwarename' ) );
		save.WriteLine( '' );
		save.WriteLine( '* * * * * * * * * * * * * * * * * * * * * * * * * * * * * *' );
		save.WriteLine( '' );
		save.WriteLine( '' );
		save.WriteLine( '' );
		save.WriteLine( '    ' + mynick );
		save.WriteLine( '    ' + cfg( 'username' ) + '@' + cfg( 'server' ) );
		save.WriteLine( '' );
		save.WriteLine( '    ' + theirnick );
		save.WriteLine( '    ' + external.wnd.params[1] );
		save.WriteLine( '' );
		save.WriteLine( '' );

		var namewidth = Math.max( mynick.length, theirnick.length );
		var myspacer = '  ';
		for ( var i = 0; i < namewidth - mynick.length; i++ )
			myspacer += ' ';
		var theirspacer = '  ';
		for ( var i = 0; i < namewidth - theirnick.length; i++ )
			theirspacer += ' ';
		var linespacer = '         ';
		for ( var i = 0; i < namewidth; i++ )
			linespacer += ' ';

		maxfilewidth -= linespacer.length;

		var date = '';
		var line = new String();
		while ( ! archive.AtEnd )
		{
			try
			{
				line = archive.ReadLine();
			}
			catch ( e )
			{
				document.getElementById( 'statusfield1' ).innerText = external.globals( 'Translator' ).Translate( 'history', 'error_read' );
				return false;
			}
			if ( day.length )
				if ( line.substr( 0, 8 ) != day )
					continue;
			if ( gQUERY.length )
				if ( line.toLowerCase().indexOf( gQUERY, 19 ) == -1 )
					continue;
			var fields = line.split( ';', 2 );
			if ( fields.length != 2 )
				continue;

			var stamp = fields[0].substr( 0, 8 );
			if ( date != stamp )
			{
				save.WriteLine( '' );
				save.WriteLine( '* * * * * * * * * * * * * * * * * * * * * * * * * * * * * *' );
				save.WriteLine( '' );
				save.WriteLine( '    ' + ( new Date( stamp.substr( 0, 4 ), stamp.substr( 4, 2 ) - 1, stamp.substr( 6, 2 ) ) ).toLocaleDateString() );
				save.WriteLine( '' );
				save.WriteLine( '* * * * * * * * * * * * * * * * * * * * * * * * * * * * * *' );
				date = stamp;
			}

			var msg = unescape( line.substr( fields[0].length + fields[1].length + 2 ) );
			var msgheader = ( fields[1] == 'in' ? theirnick + theirspacer : mynick + myspacer ) + fields[0].substr( 9, 2 ) + ':' + fields[0].substr( 12, 2 ) + '  ';
			var writeheader = true;
			var lines = msg.split( '\n' );

			for ( var i = 0; i < lines.length; i++ )
			{
				if ( lines[i].length <= maxfilewidth )
				{
					save.WriteLine( ( writeheader ? msgheader : linespacer ) + lines[i] );
					writeheader = false;
				}
				else
				{
					var start = 0;
					var end = 0;
					while ( end < lines[i].length )
					{
						if ( start + maxfilewidth < lines[i].length )
						{
							var found = lines[i].lastIndexOf( ' ', start + maxfilewidth );
							if ( found <= start )
								end = start + maxfilewidth;
							else
								end = found;
						}
						else
						{
							end = lines[i].length;
						}
						save.WriteLine( ( writeheader ? msgheader : linespacer ) + lines[i].substring( start, end ) );
						writeheader = false;
						start = end;
						while ( lines[i].charAt( start ) == ' ' ) ++start;
					}
				}
			}
		}
		archive.Close()
	}
	else if ( filetype == 'html' )
	{
		var mynick = ( cfg( 'nick' ).length ? cfg( 'nick' ) : cfg( 'username' ) ).replace( /&/mg, '&amp;' ).replace( / {2}/mg, ' &nbsp;' ).replace( /</mg, '&lt;' ).replace( />/mg, '&gt;' ).replace( /\n/mg, ' &nbsp;' );
		var myjid = cfg( 'username' ) + '@' + cfg( 'server' );
		var theirjid = external.wnd.params[1];
		var theirnick = theirjid;
		if ( external.globals( 'ClientRoster' ).Items.Exists( theirjid ) )
			theirnick = external.globals( 'ClientRoster' ).Items.Item( theirjid ).Name;
		theirnick = theirnick.replace( /&/mg, '&amp;' ).replace( / {2}/mg, ' &nbsp;' ).replace( /</mg, '&lt;' ).replace( />/mg, '&gt;' ).replace( /\n/mg, ' &nbsp;' );

		save.WriteLine( '<html>' );
		save.WriteLine( '<head>' );
		save.WriteLine( '<meta http-equiv="Content-Type" content="text/html; charset=utf-8" />' );
		save.WriteLine( '<title>' + mynick + ' - ' + theirnick + ' - ' + external.globals( 'softwarename' ) + '</title>' );
		save.WriteLine( '<style type="text/css">' );
		save.WriteLine( '<!--' );
		save.WriteLine( 'html, body { background-color: #fff; color: #000; }' );
		save.WriteLine( 'td { font-size: small; font-family: Arial; }' );
		save.WriteLine( 'hr { margin-top: 20px; margin-bottom: 20px; }' );
		save.WriteLine( 'h4 { margin-left: 20px; }' );
		save.WriteLine( '-->' );
		save.WriteLine( '</style>' );
		save.WriteLine( '</head>' );
		save.WriteLine( '<body>' );
		save.WriteLine( '<h1>' + external.globals( 'softwarename' ) + '</h1>' );
		save.WriteLine( '<h3>' + mynick + '</h3>' );
		save.WriteLine( '<h4>' + myjid + '</h5>' );
		save.WriteLine( '<h3>' + theirnick + '</h3>' );
		save.WriteLine( '<h4>' + theirjid + '</h5>' );
		save.WriteLine( '<table width="100%" style="table-layout: fixed">' );
		save.WriteLine( '<col width="100" /><col width="60" /><col />' );

		var i = 0;
		var date = '';
		var line = new String();
		while ( ! archive.AtEnd )
		{
			try
			{
				line = archive.ReadLine();
			}
			catch ( e )
			{
				document.getElementById( 'statusfield1' ).innerText = external.globals( 'Translator' ).Translate( 'history', 'error_read' );
				return false;
			}
			if ( day.length )
				if ( line.substr( 0, 8 ) != day )
					continue;
			if ( gQUERY.length )
				if ( line.toLowerCase().indexOf( gQUERY, 19 ) == -1 )
					continue;
			var fields = line.split( ';', 2 );
			if ( fields.length != 2 )
				continue;

			var stamp = fields[0].substr( 0, 8 );
			if ( date != stamp )
			{
				save.WriteLine( '<tr><td colspan="3"><hr /></tr>' );
				save.WriteLine( '<tr><td colspan="3"><h2>' + ( new Date( stamp.substr( 0, 4 ), stamp.substr( 4, 2 ) - 1, stamp.substr( 6, 2 ) ) ).toLocaleDateString() + '</h2></td></tr>' );
				date = stamp;
			}

			var msg = unescape( line.substr( fields[0].length + fields[1].length + 2 ) ).replace( /&/mg, '&amp;' ).replace( / {2}/mg, ' &nbsp;' ).replace( /</mg, '&lt;' ).replace( />/mg, '&gt;' ).replace( /\n/mg, '<BR>' );
			save.WriteLine( '<tr valign="top"><td>' + ( fields[1] == 'in' ? theirnick : mynick ) + '</td><td>' + fields[0].substr( 9, 2 ) + ':' + fields[0].substr( 12, 2 ) + '</td><td>' + msg + '</td></tr>' );
			++i;
		}

		save.WriteLine( '</table>' );
		save.WriteLine( '<hr />' );
		save.WriteLine( '<p align="right">' + i + ' message' + ( i == 1 ? '' : 's' ) + '</p>' );
		save.WriteLine( '</body>' );
		save.WriteLine( '</html>' );
	}
	else if ( filetype == 'xml' )
	{
		var mynick = ( cfg( 'nick' ).length ? cfg( 'nick' ) : cfg( 'username' ) ).replace( /&/mg, '&amp;' ).replace( /</mg, '&lt;' ).replace( />/mg, '&gt;' );
		var myjid = cfg( 'username' ) + '@' + cfg( 'server' );
		var theirjid = external.wnd.params[1];
		var theirnick = theirjid;
		if ( external.globals( 'ClientRoster' ).Items.Exists( theirjid ) )
			theirnick = external.globals( 'ClientRoster' ).Items.Item( theirjid ).Name;
		theirnick = theirnick.replace( /&/mg, '&amp;' ).replace( /</mg, '&lt;' ).replace( />/mg, '&gt;' );

		save.WriteLine( '<?xml version="1.0"?>' );
		save.WriteLine( '<history>' );
		save.WriteLine( '  <participant>' );
		save.WriteLine( '    <name>' + mynick + '</name>' );
		save.WriteLine( '    <jid>' + myjid + '</jid>' );
		save.WriteLine( '  </participant>' );
		save.WriteLine( '  <participant>' );
		save.WriteLine( '    <name>' + theirnick + '</name>' );
		save.WriteLine( '    <jid>' + theirjid + '</jid>' );
		save.WriteLine( '  </participant>' );

		var line = new String();
		while ( ! archive.AtEnd )
		{
			try
			{
				line = archive.ReadLine();
			}
			catch ( e )
			{
				document.getElementById( 'statusfield1' ).innerText = external.globals( 'Translator' ).Translate( 'history', 'error_read' );
				return false;
			}
			if ( day.length )
				if ( line.substr( 0, 8 ) != day )
					continue;
			if ( gQUERY.length )
				if ( line.toLowerCase().indexOf( gQUERY, 19 ) == -1 )
					continue;
			var fields = line.split( ';', 2 );
			if ( fields.length != 2 )
				continue;

			var msg = unescape( line.substr( fields[0].length + fields[1].length + 2 ) ).replace( /&/mg, '&amp;' ).replace( /</mg, '&lt;' ).replace( />/mg, '&gt;' );
			save.WriteLine( '  <message>' );
			save.WriteLine( '    <time>' + fields[0] + '</time>' );
			save.WriteLine( '    <from>' + ( fields[1] == 'in' ? theirjid : myjid ) + '</from>' );
			save.WriteLine( '    <body>' + msg + '</body>' );
			save.WriteLine( '  </message>' );
		}

		save.WriteLine( '</history>' );
	}

	save.Close();
	archive.Close();
}

function printer ( day )
{
	if ( ! gCOUNT )
		return external.wnd.messageBox( true, external.globals( 'Translator' ).Translate( 'history', 'error_print' ), external.globals( 'softwarename' ), 0 | 48 );
	gPRINTDAY = day;
	window.print();
}

function showprint ( day )
{
	var days = document.getElementById( 'log' ).children.tags( 'DIV' );
	for ( var i = 0; i < days.length; ++i )
	{
		var node = days.item( i );
		if ( node.className != 'date' && node.className != 'date-over' )
			continue;
		if ( node.day == day || ! day.length )
		{
			if ( document.getElementById( node.day ).style.display == 'none' )
				toggle( node );
		}
		else
		{
			document.getElementById( node.day ).style.display = 'none';
			node.style.display = 'none';
		}
	}
}

function hideprint ( day )
{
	var days = document.getElementById( 'log' ).children.tags( 'DIV' );
	for ( var i = 0; i < days.length; ++i )
	{
		var node = days.item( i );
		if ( node.className != 'date' && node.className != 'date-over' )
			continue;
		if ( node.day != day || ! day.length )
		{
			node.style.display = 'block';
			var txt = document.getElementById( node.day );
			node.children(0).children(0).children(2).src = '../images/history/arrow-right.png';
			txt.style.display = 'none';
		}
	}
}

function RunFilter ()
{
	filter( document.getElementById( 'search' ).value );
}