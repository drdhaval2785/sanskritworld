// set Object of Image Array...
var currentTrack = 0;
var trackLength = 100;
var hoverControlFlag = false;
$(document).ready(function()
{
if($('div#review_slider').length > 0)
	{
		var thisObj_r= $('div#review_slider');
		thisObj_r.slides({
					start:1,
					generateNextPrev: true,
					effect: 'slide',
					hoverPause: true,
					autoHeight: true,
					slideSpeed:700,
					generatePagination: false,
					animationComplete: function(current){
					  var slides_length = thisObj_r.find("div.slides_control > div").length;
				  
					  if(thisObj_r.find("a.prev").hasClass("prev_disabled")) { thisObj_r.find("a.prev").removeClass("prev_disabled"); }
					  else if(thisObj_r.find("a.next").hasClass("next_disabled")) { thisObj_r.find("a.next").removeClass("next_disabled") }
						
					  if(current == 1)
					  {
						thisObj_r.find("a.prev").addClass("prev_disabled");
					  }
					  else if(current == slides_length)
					  {
						 thisObj_r.find("a.next").addClass("next_disabled");
					  }
					  
					}							
				});
				
			// review_slider carousel onload settings....
			thisObj_r.find("a.prev").addClass("prev_disabled");
		
		// what's this Tooltip settings..
		$(".tooltip_required").mousemove(function (e)
		{
			showToolTip(e,this,'class');
		});
		
		$(".tooltip_required").mouseleave(function()
		{
			closeTooltip(this);
		});			
	}



if($('div#brandslider').length > 0)
	{
		var thisObj_r= $('div#brandslider');
		thisObj_r.slides({
					start:1,
					generateNextPrev: true,
					effect: 'slide',
					hoverPause: true,
					autoHeight: true,
					slideSpeed:700,
					generatePagination: false,
					animationComplete: function(current){
					  var slides_length = thisObj_r.find("div.brandslider > div").length;
				  
					  if(thisObj_r.find("a.prev").hasClass("prev_disabled")) { thisObj_r.find("a.prev").removeClass("prev_disabled"); }
					  else if(thisObj_r.find("a.next").hasClass("next_disabled")) { thisObj_r.find("a.next").removeClass("next_disabled") }
						
					  if(current == 1)
					  {
						thisObj_r.find("a.prev").addClass("prev_disabled");
					  }
					  else if(current == slides_length)
					  {
						 thisObj_r.find("a.next").addClass("next_disabled");
					  }
					  
					}							
				});
				
			// review_slider carousel onload settings....
			thisObj_r.find("a.prev").addClass("prev_disabled");
		
		// what's this Tooltip settings..
		$(".tooltip_required").mousemove(function (e)
		{
			showToolTip(e,this,'class');
		});
		
		$(".tooltip_required").mouseleave(function()
		{
			closeTooltip(this);
		});			
	}
});  

var prefixId_orClass=null;
function showToolTip(evt,currentobj,className)
{
	var elm_operation = $(currentobj).attr("rel");
	if(className=="class")
	{
		prefixId_orClass = ".";
	}
	else
	{
		prefixId_orClass="#";
	}
	
	
	var leftPos=(evt.pageX- $(prefixId_orClass+elm_operation).width() + 20)+"px";
	var topPos=(evt.pageY - $(prefixId_orClass+elm_operation).height() - 18)+"px";
	
	console.log(topPos);
	$(prefixId_orClass+elm_operation).css( { "position":"absolute", "left": (leftPos), "top": (topPos) } );
	$(prefixId_orClass+elm_operation).fadeIn(400);
}

var closeTooltip = function(currentobj)
{
	var elm_operation = $(currentobj).attr("rel");
	$(prefixId_orClass+elm_operation).fadeOut(400);
}

var setImageArray = function(currDiv,currImg, fill_index)
{
	if(currImg.hasClass("loading"))
	{
	   currDiv.find("img:first").attr("src","images/slideshow/"+imgArray[fill_index]);
	   currImg.removeClass("loading");
	}
}



function isNumberKey(evt)
{
 var charCode = (evt.which) ? evt.which : evt.keyCode
 if (charCode > 31 && charCode!=46 && (charCode < 48 || charCode > 57))
	return false;

 return true;
}


function validateForm()
{
	var formObj = document.getElementById("app_download_form");
	if(formObj.mobileno.value.length < 10)
	{
		if($("#download_success").is(":visible")){	$("#download_success").hide(); }
		if($("#download_error").is(":visible") == false) {	$("#download_error").hide().fadeIn('medium'); }
		formObj.mobileno.focus();
		return false;
	}
	else
	{
		$.getJSON("http://m.makemytrip.com/search.json?callback=?",{
			mobileNumber: formObj.mobileno.value
		},function(response) {
			// Handle response here
			//alert(response);
			//console.info("Twitter returned: ",tweets);
		});

		if($("#download_error").is(":visible"))
		{
			$("#download_error").hide();
		}
		formObj.mobileno.focus();
		if($("#download_success").is(":visible") == false){ $("#download_success").hide().fadeIn('medium');	}
	}
} //validate form end()..

$(document).ready(function() {
	//slider 	
	$('#slider').nivoSlider();	                  
});