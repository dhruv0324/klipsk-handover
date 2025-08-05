from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from ..services.scraper_service import ScraperService
from ..schemas.ScraperSchema import ScrapeUrlRequest, ScrapeUrlResponse
import io
import logging

router = APIRouter()

@router.post("/scrape-url")
async def scrape_url(request: ScrapeUrlRequest):
    try:
        logging.info(f"Starting to scrape URL: {request.url}")
        
        # Scrape the URL
        text = ScraperService.scrape_url(request.url)
        logging.info("Successfully scraped URL content")
        
        # Process with LLM
        logging.info("Starting LLM processing")
        questions = ScraperService.process_with_llm(text)
        logging.info(f"Successfully processed text with LLM, found {len(questions)} questions")
        
        # Check if we got any valid questions
        if not questions:
            raise HTTPException(
                status_code=404,
                detail="No valid questions could be extracted from this URL. Please try a different page with clearer quiz content."
            )
        
        # Create Excel file
        logging.info("Creating Excel file")
        excel_file = ScraperService.create_excel(questions)
        logging.info("Successfully created Excel file")
        
        # Return Excel file as a downloadable response
        return StreamingResponse(
            io.BytesIO(excel_file.getvalue()),
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={
                "Content-Disposition": "attachment; filename=scraped_questions.xlsx"
            }
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logging.error(f"Error in scrape_url: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e)) 