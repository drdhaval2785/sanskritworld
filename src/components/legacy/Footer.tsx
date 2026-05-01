export function Footer() {
  return (
    <>
      <div id="footercontent">
        <div className="footerwrapper text-justify">
          <h2>About Sanskritworld</h2>
          <p>
            This site is mainly using content which has been entered painstakingly by hundreds
            of dedicated scholars related to www.sanskritdocuments.org, GRETIL, Gaudiya Grantha
            Mandira and some other sources. The purpose of this site is to make the scriptures
            available in Devanagari Unicode format which is easy to search. This is for
            scholarly purpose only. Not to be used for Commercial purpose as a gentleman's
            promise. The data entered in other formats and encoding are converted to the
            unicode format for uniformity and ease of search. The terms of usage and copyright
            would be the same as the original site.
          </p>
        </div>
      </div>

      <div id="footerlinks">
        <div className="footerwrapper text-center iconlogo">
          <ul className="socialicon">
            <li>
              <img src="/legacy/images/icon_googleplus.jpg" width={24} height={24} alt="" />
            </li>
            <li>
              <img src="/legacy/images/icon_fb.jpg" width={24} height={24} alt="" />
            </li>
            <li>
              <img src="/legacy/images/icon_twiiter.jpg" width={24} height={24} alt="" />
            </li>
          </ul>
          Contact and feedback: drdhaval2785@gmail.com
        </div>
      </div>
    </>
  )
}
